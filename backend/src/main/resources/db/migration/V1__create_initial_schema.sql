CREATE TABLE clients (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE CHECK (name != '' AND name = btrim(name))
);

CREATE TABLE channels (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE CHECK (name != '' AND name = btrim(name))
);

CREATE TABLE campaign_spend (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    client_id BIGINT NOT NULL REFERENCES clients (id),
    spend_date DATE NOT NULL,
    channel_id BIGINT NOT NULL REFERENCES channels (id),
    campaign TEXT NOT NULL CHECK (campaign != '' AND campaign = btrim(campaign)),
    spend_cents BIGINT NOT NULL CHECK (spend_cents >= 0)
    impressions BIGINT NOT NULL CHECK (impressions >= 0),

    CONSTRAINT uq_campaign_spend_business_key
        UNIQUE (client_id, spend_date, channel_id, campaign)
);

CREATE TABLE imports (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    file_name TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'QUEUED'
        CHECK (status IN ('QUEUED', 'RUNNING', 'COMPLETED', 'FAILED')),
    rows_read BIGINT NOT NULL DEFAULT 0 CHECK (rows_read >= 0),
    valid_rows BIGINT NOT NULL DEFAULT 0 CHECK (valid_rows >= 0),
    invalid_rows BIGINT NOT NULL DEFAULT 0 CHECK (invalid_rows >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMPTZ,
    finished_at TIMESTAMPTZ,
    error_message TEXT,
);

CREATE UNIQUE INDEX uq_imports_single_running
    ON imports (status) WHERE status = 'RUNNING';