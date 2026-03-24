-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Fast pincode lookup
CREATE TABLE pincode_lookup (
  pincode CHAR(6) PRIMARY KEY,
  district TEXT,
  state TEXT,
  lok_sabha_constituency TEXT,
  vidhan_sabha_constituency TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Constituency boundaries
CREATE TABLE constituencies (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('lok_sabha', 'vidhan_sabha')),
  state TEXT,
  boundary GEOMETRY(MULTIPOLYGON, 4326),
  election_year INT,
  UNIQUE (name, type, state)
);

-- Representatives
CREATE TABLE representatives (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  role TEXT CHECK (role IN ('mp', 'mla', 'dm', 'mayor', 'corporator', 'ward_member')),
  constituency_id INT REFERENCES constituencies(id),
  constituency TEXT,
  district TEXT,
  state TEXT,
  party TEXT,
  photo_url TEXT,
  email TEXT,
  phone TEXT,
  office_address TEXT,
  official_profile_url TEXT,
  myneta_url TEXT,
  effective_from DATE,
  effective_until DATE,
  data_source TEXT,
  confidence TEXT CHECK (confidence IN ('verified', 'scraped', 'manual')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Join table: pincode to representatives
CREATE TABLE pincode_representatives (
  pincode CHAR(6) REFERENCES pincode_lookup(pincode),
  representative_id INT REFERENCES representatives(id),
  PRIMARY KEY (pincode, representative_id)
);

-- Error reports
CREATE TABLE error_reports (
  id SERIAL PRIMARY KEY,
  representative_id INT REFERENCES representatives(id),
  location_query TEXT,
  issue_type TEXT,
  description TEXT,
  reporter_email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Spatial index
CREATE INDEX idx_constituencies_boundary ON constituencies USING GIST(boundary);
CREATE INDEX idx_representatives_role ON representatives(role);
CREATE INDEX idx_pincode_lookup_state ON pincode_lookup(state);
