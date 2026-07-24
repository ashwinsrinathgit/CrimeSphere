CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(64) UNIQUE NOT NULL,
    description VARCHAR(255) DEFAULT ''
);

CREATE TABLE permissions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(128) UNIQUE NOT NULL,
    description VARCHAR(255) DEFAULT ''
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    display_name VARCHAR(128) NOT NULL,
    hashed_password VARCHAR(512) NOT NULL,
    primary_role VARCHAR(64) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE user_roles (
    user_id INTEGER REFERENCES users(id),
    role_id INTEGER REFERENCES roles(id),
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE role_permissions (
    role_id INTEGER REFERENCES roles(id),
    permission_id INTEGER REFERENCES permissions(id),
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    actor_email VARCHAR(255) NOT NULL,
    action VARCHAR(255) NOT NULL,
    target VARCHAR(255) NOT NULL,
    status VARCHAR(64) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL,
    metadata_json JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE locations (
    id VARCHAR(32) PRIMARY KEY,
    district VARCHAR(128) NOT NULL,
    city VARCHAR(128) NOT NULL,
    neighborhood VARCHAR(128) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    urban_rural VARCHAR(32) NOT NULL
);

CREATE TABLE police_stations (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    district VARCHAR(128) NOT NULL,
    city VARCHAR(128) NOT NULL,
    location_id VARCHAR(32) REFERENCES locations(id)
);

CREATE TABLE officers (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    rank VARCHAR(64) NOT NULL,
    badge_number VARCHAR(64) UNIQUE NOT NULL,
    police_station_id VARCHAR(32) REFERENCES police_stations(id),
    specialization VARCHAR(128) NOT NULL
);

CREATE TABLE victims (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    age INTEGER NOT NULL,
    gender VARCHAR(32) NOT NULL,
    occupation VARCHAR(128) NOT NULL,
    income_category VARCHAR(64) NOT NULL,
    education_level VARCHAR(64) NOT NULL,
    migration_status VARCHAR(64) NOT NULL,
    location_id VARCHAR(32) REFERENCES locations(id),
    mobile_ids JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE criminal_groups (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    gang_type VARCHAR(128) NOT NULL,
    primary_district VARCHAR(128) NOT NULL,
    primary_location_id VARCHAR(32) REFERENCES locations(id),
    speciality VARCHAR(128) NOT NULL,
    threat_level VARCHAR(64) NOT NULL,
    estimated_members INTEGER NOT NULL
);

CREATE TABLE offenders (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    aliases JSONB DEFAULT '[]'::jsonb,
    age INTEGER NOT NULL,
    gender VARCHAR(32) NOT NULL,
    district VARCHAR(128) NOT NULL,
    location_id VARCHAR(32) REFERENCES locations(id),
    crime_specialization VARCHAR(128) NOT NULL,
    previous_crimes INTEGER NOT NULL,
    violence_indicators INTEGER NOT NULL,
    financial_activity_index INTEGER NOT NULL,
    risk_score INTEGER NOT NULL,
    risk_band VARCHAR(32) NOT NULL,
    known_associate_ids JSONB DEFAULT '[]'::jsonb,
    gang_id VARCHAR(32) REFERENCES criminal_groups(id),
    fir_ids JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE vehicles (
    id VARCHAR(32) PRIMARY KEY,
    registration_number VARCHAR(64) UNIQUE NOT NULL,
    vehicle_type VARCHAR(64) NOT NULL,
    make VARCHAR(64) NOT NULL,
    color VARCHAR(64) NOT NULL,
    status VARCHAR(64) NOT NULL
);

CREATE TABLE mobile_numbers (
    id VARCHAR(32) PRIMARY KEY,
    number VARCHAR(32) UNIQUE NOT NULL,
    telecom_provider VARCHAR(64) NOT NULL,
    activation_state VARCHAR(64) NOT NULL,
    owner_type VARCHAR(64) NOT NULL
);

CREATE TABLE organizations (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    organization_type VARCHAR(128) NOT NULL,
    location_id VARCHAR(32) REFERENCES locations(id),
    risk_flag VARCHAR(64) NOT NULL,
    known_for VARCHAR(255) NOT NULL
);

CREATE TABLE bank_accounts (
    id VARCHAR(32) PRIMARY KEY,
    account_number VARCHAR(64) UNIQUE NOT NULL,
    bank_name VARCHAR(128) NOT NULL,
    ifsc_code VARCHAR(32) NOT NULL,
    branch_city VARCHAR(128) NOT NULL,
    linked_organization_id VARCHAR(32) REFERENCES organizations(id),
    risk_label VARCHAR(64) NOT NULL
);

CREATE TABLE firs (
    id VARCHAR(32) PRIMARY KEY,
    fir_number VARCHAR(64) UNIQUE NOT NULL,
    crime_category VARCHAR(128) NOT NULL,
    sub_category VARCHAR(255) NOT NULL,
    filing_timestamp TIMESTAMPTZ NOT NULL,
    incident_timestamp TIMESTAMPTZ NOT NULL,
    status VARCHAR(64) NOT NULL,
    district VARCHAR(128) NOT NULL,
    city VARCHAR(128) NOT NULL,
    location_id VARCHAR(32) REFERENCES locations(id),
    police_station_id VARCHAR(32) REFERENCES police_stations(id),
    investigation_officer_id VARCHAR(32) REFERENCES officers(id),
    victim_ids JSONB DEFAULT '[]'::jsonb,
    offender_ids JSONB DEFAULT '[]'::jsonb,
    witness_statement_ids JSONB DEFAULT '[]'::jsonb,
    linked_transaction_ids JSONB DEFAULT '[]'::jsonb,
    call_record_ids JSONB DEFAULT '[]'::jsonb,
    gang_ids JSONB DEFAULT '[]'::jsonb,
    sections_invoked JSONB DEFAULT '[]'::jsonb,
    summary TEXT NOT NULL,
    complaint_description TEXT NOT NULL,
    investigation_notes TEXT NOT NULL
);

CREATE TABLE transactions (
    id VARCHAR(32) PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL,
    from_account_id VARCHAR(32) REFERENCES bank_accounts(id),
    to_account_id VARCHAR(32) REFERENCES bank_accounts(id),
    amount DOUBLE PRECISION NOT NULL,
    transaction_type VARCHAR(128) NOT NULL,
    channel VARCHAR(64) NOT NULL,
    linked_offender_id VARCHAR(32) REFERENCES offenders(id),
    linked_organization_id VARCHAR(32) REFERENCES organizations(id),
    narration VARCHAR(255) NOT NULL,
    suspicion_score DOUBLE PRECISION NOT NULL
);

CREATE TABLE witness_statements (
    id VARCHAR(32) PRIMARY KEY,
    fir_id VARCHAR(32) REFERENCES firs(id),
    witness_name VARCHAR(255) NOT NULL,
    statement_timestamp TIMESTAMPTZ NOT NULL,
    location_id VARCHAR(32) REFERENCES locations(id),
    credibility_score DOUBLE PRECISION NOT NULL,
    statement TEXT NOT NULL
);

CREATE TABLE audio_transcripts (
    id VARCHAR(32) PRIMARY KEY,
    call_record_id VARCHAR(32) NOT NULL,
    transcript_type VARCHAR(64) NOT NULL,
    language VARCHAR(32) NOT NULL,
    transcript TEXT NOT NULL,
    crime_relevance_score DOUBLE PRECISION NOT NULL
);

CREATE TABLE investigations (
    id VARCHAR(32) PRIMARY KEY,
    fir_id VARCHAR(32) UNIQUE REFERENCES firs(id),
    lead_summary TEXT NOT NULL,
    similarity_cluster VARCHAR(64) NOT NULL,
    ai_summary TEXT NOT NULL,
    recommended_actions JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE case_timelines (
    id VARCHAR(32) PRIMARY KEY,
    fir_id VARCHAR(32) REFERENCES firs(id),
    events JSONB DEFAULT '[]'::jsonb,
    playback_ready BOOLEAN DEFAULT TRUE
);

CREATE TABLE risk_scores (
    id SERIAL PRIMARY KEY,
    offender_id VARCHAR(32) REFERENCES offenders(id),
    risk_score INTEGER NOT NULL,
    risk_band VARCHAR(32) NOT NULL,
    explanation TEXT NOT NULL,
    factors JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE alerts (
    id VARCHAR(32) PRIMARY KEY,
    category VARCHAR(128) NOT NULL,
    severity VARCHAR(32) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    related_entity_id VARCHAR(64),
    metadata_json JSONB DEFAULT '{}'::jsonb
);
