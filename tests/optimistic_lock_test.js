const axios = require("axios");

async function runTest() {
  const body = { price: 999999, version: 1 };

  const req1 = axios.put("http://localhost:8090/us/properties/10", body, {
    headers: { "X-Request-ID": "concurrent-1" },
  });

  const req2 = axios.put("http://localhost:8090/us/properties/10", body, {
    headers: { "X-Request-ID": "concurrent-2" },
  });

  try {
    await Promise.all([req1, req2]);
  } catch (err) {
    console.log("One request failed as expected:", err.response.data);
  }
}

runTest();
