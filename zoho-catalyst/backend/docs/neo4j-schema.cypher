CREATE CONSTRAINT offender_id IF NOT EXISTS FOR (o:Offender) REQUIRE o.id IS UNIQUE;
CREATE CONSTRAINT victim_id IF NOT EXISTS FOR (v:Victim) REQUIRE v.id IS UNIQUE;
CREATE CONSTRAINT fir_id IF NOT EXISTS FOR (f:FIR) REQUIRE f.id IS UNIQUE;
CREATE CONSTRAINT location_id IF NOT EXISTS FOR (l:Location) REQUIRE l.id IS UNIQUE;
CREATE CONSTRAINT vehicle_id IF NOT EXISTS FOR (v:Vehicle) REQUIRE v.id IS UNIQUE;
CREATE CONSTRAINT mobile_id IF NOT EXISTS FOR (m:Mobile) REQUIRE m.id IS UNIQUE;
CREATE CONSTRAINT bank_account_id IF NOT EXISTS FOR (b:BankAccount) REQUIRE b.id IS UNIQUE;
CREATE CONSTRAINT organization_id IF NOT EXISTS FOR (o:Organization) REQUIRE o.id IS UNIQUE;
CREATE CONSTRAINT officer_id IF NOT EXISTS FOR (o:Officer) REQUIRE o.id IS UNIQUE;
CREATE CONSTRAINT crime_group_id IF NOT EXISTS FOR (g:CrimeGroup) REQUIRE g.id IS UNIQUE;

CREATE INDEX offender_name IF NOT EXISTS FOR (o:Offender) ON (o.name);
CREATE INDEX fir_category IF NOT EXISTS FOR (f:FIR) ON (f.category);
CREATE INDEX location_district IF NOT EXISTS FOR (l:Location) ON (l.district);

// Relationship model
// (:Offender)-[:ASSOCIATED_WITH]->(:Offender)
// (:Offender)-[:OWNS]->(:Vehicle|:Mobile|:BankAccount)
// (:Offender)-[:PARTICIPATED_IN]->(:FIR)
// (:Officer)-[:INVESTIGATED_BY]->(:FIR)
// (:FIR)-[:LOCATED_AT]->(:Location)
// (:Victim)-[:LOCATED_AT]->(:Location)
// (:Offender)-[:VISITED]->(:Location)
// (:BankAccount)-[:TRANSFERRED_MONEY]->(:BankAccount)
// (:Offender)-[:CALLED]->(:Mobile)
// (:Offender)-[:ASSOCIATED_WITH]->(:CrimeGroup)

// Use backend endpoint /seed/neo4j or generated/neo4j-seed.cypher
// to materialize demo nodes and relationships.
