CREATE TABLE properties (
    id BIGSERIAL PRIMARY KEY,
    price DECIMAL NOT NULL,
    bedrooms INTEGER,
    bathrooms INTEGER,
    region_origin VARCHAR(2) NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO properties (price, bedrooms, bathrooms, region_origin)
SELECT 
    (random() * 900000 + 100000)::INT,
    (random() * 5 + 1)::INT,
    (random() * 3 + 1)::INT,
    'us'
FROM generate_series(1,1000);

CREATE TABLE idempotency_keys (
    id SERIAL PRIMARY KEY,
    request_id VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
