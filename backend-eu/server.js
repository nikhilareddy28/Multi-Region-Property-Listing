const express = require("express");
const { Pool } = require("pg");
const { Kafka } = require("kafkajs");

const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const kafka = new Kafka({
  clientId: process.env.REGION,
  brokers: [process.env.KAFKA_BROKER],
});

const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: process.env.REGION + "-group" });

let lastConsumedTime = null;

async function startKafka() {
  await producer.connect();

  await consumer.connect();
  await consumer.subscribe({ topic: "property-updates", fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const data = JSON.parse(message.value.toString());

      if (data.region_origin === process.env.REGION) return;

      await pool.query(
        `UPDATE properties 
         SET price=$1, version=$2, updated_at=$3 
         WHERE id=$4`,
        [data.price, data.version, data.updated_at, data.id]
      );

      lastConsumedTime = new Date(data.updated_at);
    },
  });
}

startKafka();

app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

app.get("/replication-lag", (req, res) => {
  if (!lastConsumedTime) return res.json({ lag_seconds: 0 });

  const now = new Date();
  const lag = (now - lastConsumedTime) / 1000;

  res.json({ lag_seconds: lag });
});

app.put("/properties/:id", async (req, res) => {
  const requestId = req.headers["x-request-id"];
  const { id } = req.params;
  const { price, version } = req.body;

  if (!requestId) return res.status(400).send("X-Request-ID required");

  try {
    await pool.query(
      "INSERT INTO idempotency_keys(request_id) VALUES($1)",
      [requestId]
    );
  } catch {
    return res.status(422).send("Duplicate request");
  }

  const result = await pool.query(
    "SELECT * FROM properties WHERE id=$1",
    [id]
  );

  if (result.rows.length === 0)
    return res.status(404).send("Not found");

  if (result.rows[0].version !== version)
    return res.status(409).send("Version conflict");

  const updated = await pool.query(
    `UPDATE properties 
     SET price=$1, version=version+1, updated_at=NOW() 
     WHERE id=$2 RETURNING *`,
    [price, id]
  );

  const property = updated.rows[0];

  await producer.send({
    topic: "property-updates",
    messages: [
      {
        value: JSON.stringify({
          ...property,
          region_origin: process.env.REGION,
        }),
      },
    ],
  });

  res.json(property);
});

app.listen(3000, () =>
  console.log(`Server running in ${process.env.REGION}`)
);
