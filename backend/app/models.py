from __future__ import annotations

from datetime import datetime

from sqlalchemy import JSON, Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Table, Text
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


user_roles = Table(
    "user_roles",
    Base.metadata,
    Column("user_id", ForeignKey("users.id"), primary_key=True),
    Column("role_id", ForeignKey("roles.id"), primary_key=True),
)

role_permissions = Table(
    "role_permissions",
    Base.metadata,
    Column("role_id", ForeignKey("roles.id"), primary_key=True),
    Column("permission_id", ForeignKey("permissions.id"), primary_key=True),
)


class Role(Base):
    __tablename__ = "roles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    description: Mapped[str] = mapped_column(String(255), default="")


class Permission(Base):
    __tablename__ = "permissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    description: Mapped[str] = mapped_column(String(255), default="")


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    display_name: Mapped[str] = mapped_column(String(128))
    hashed_password: Mapped[str] = mapped_column(String(512))
    primary_role: Mapped[str] = mapped_column(String(64), index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    actor_email: Mapped[str] = mapped_column(String(255), index=True)
    action: Mapped[str] = mapped_column(String(255))
    target: Mapped[str] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(64))
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    metadata_json: Mapped[dict] = mapped_column(JSON, default=dict)


class Location(Base):
    __tablename__ = "locations"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    district: Mapped[str] = mapped_column(String(128), index=True)
    city: Mapped[str] = mapped_column(String(128), index=True)
    neighborhood: Mapped[str] = mapped_column(String(128))
    latitude: Mapped[float] = mapped_column(Float)
    longitude: Mapped[float] = mapped_column(Float)
    urban_rural: Mapped[str] = mapped_column(String(32))


class PoliceStation(Base):
    __tablename__ = "police_stations"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    district: Mapped[str] = mapped_column(String(128), index=True)
    city: Mapped[str] = mapped_column(String(128))
    location_id: Mapped[str] = mapped_column(ForeignKey("locations.id"))


class Officer(Base):
    __tablename__ = "officers"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    rank: Mapped[str] = mapped_column(String(64))
    badge_number: Mapped[str] = mapped_column(String(64), unique=True)
    police_station_id: Mapped[str] = mapped_column(ForeignKey("police_stations.id"))
    specialization: Mapped[str] = mapped_column(String(128))


class Victim(Base):
    __tablename__ = "victims"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    age: Mapped[int] = mapped_column(Integer)
    gender: Mapped[str] = mapped_column(String(32))
    occupation: Mapped[str] = mapped_column(String(128))
    income_category: Mapped[str] = mapped_column(String(64))
    education_level: Mapped[str] = mapped_column(String(64))
    migration_status: Mapped[str] = mapped_column(String(64))
    location_id: Mapped[str] = mapped_column(ForeignKey("locations.id"))
    mobile_ids: Mapped[list[str]] = mapped_column(JSON, default=list)


class Offender(Base):
    __tablename__ = "offenders"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    aliases: Mapped[list[str]] = mapped_column(JSON, default=list)
    age: Mapped[int] = mapped_column(Integer)
    gender: Mapped[str] = mapped_column(String(32))
    district: Mapped[str] = mapped_column(String(128), index=True)
    location_id: Mapped[str] = mapped_column(ForeignKey("locations.id"))
    crime_specialization: Mapped[str] = mapped_column(String(128))
    previous_crimes: Mapped[int] = mapped_column(Integer)
    violence_indicators: Mapped[int] = mapped_column(Integer)
    financial_activity_index: Mapped[int] = mapped_column(Integer)
    risk_score: Mapped[int] = mapped_column(Integer)
    risk_band: Mapped[str] = mapped_column(String(32))
    known_associate_ids: Mapped[list[str]] = mapped_column(JSON, default=list)
    gang_id: Mapped[str | None] = mapped_column(ForeignKey("criminal_groups.id"), nullable=True)
    fir_ids: Mapped[list[str]] = mapped_column(JSON, default=list)


class Vehicle(Base):
    __tablename__ = "vehicles"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    registration_number: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    vehicle_type: Mapped[str] = mapped_column(String(64))
    make: Mapped[str] = mapped_column(String(64))
    color: Mapped[str] = mapped_column(String(64))
    status: Mapped[str] = mapped_column(String(64))


class MobileNumber(Base):
    __tablename__ = "mobile_numbers"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    number: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    telecom_provider: Mapped[str] = mapped_column(String(64))
    activation_state: Mapped[str] = mapped_column(String(64))
    owner_type: Mapped[str] = mapped_column(String(64))


class BankAccount(Base):
    __tablename__ = "bank_accounts"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    account_number: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    bank_name: Mapped[str] = mapped_column(String(128))
    ifsc_code: Mapped[str] = mapped_column(String(32))
    branch_city: Mapped[str] = mapped_column(String(128))
    linked_organization_id: Mapped[str | None] = mapped_column(ForeignKey("organizations.id"), nullable=True)
    risk_label: Mapped[str] = mapped_column(String(64))


class Organization(Base):
    __tablename__ = "organizations"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    organization_type: Mapped[str] = mapped_column(String(128))
    location_id: Mapped[str] = mapped_column(ForeignKey("locations.id"))
    risk_flag: Mapped[str] = mapped_column(String(64))
    known_for: Mapped[str] = mapped_column(String(255))


class CriminalGroup(Base):
    __tablename__ = "criminal_groups"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    gang_type: Mapped[str] = mapped_column(String(128))
    primary_district: Mapped[str] = mapped_column(String(128), index=True)
    primary_location_id: Mapped[str] = mapped_column(ForeignKey("locations.id"))
    speciality: Mapped[str] = mapped_column(String(128))
    threat_level: Mapped[str] = mapped_column(String(64))
    estimated_members: Mapped[int] = mapped_column(Integer)


class FIR(Base):
    __tablename__ = "firs"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    fir_number: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    crime_category: Mapped[str] = mapped_column(String(128), index=True)
    sub_category: Mapped[str] = mapped_column(String(255))
    filing_timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    incident_timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(64), index=True)
    district: Mapped[str] = mapped_column(String(128), index=True)
    city: Mapped[str] = mapped_column(String(128))
    location_id: Mapped[str] = mapped_column(ForeignKey("locations.id"))
    police_station_id: Mapped[str] = mapped_column(ForeignKey("police_stations.id"))
    investigation_officer_id: Mapped[str] = mapped_column(ForeignKey("officers.id"))
    victim_ids: Mapped[list[str]] = mapped_column(JSON, default=list)
    offender_ids: Mapped[list[str]] = mapped_column(JSON, default=list)
    witness_statement_ids: Mapped[list[str]] = mapped_column(JSON, default=list)
    linked_transaction_ids: Mapped[list[str]] = mapped_column(JSON, default=list)
    call_record_ids: Mapped[list[str]] = mapped_column(JSON, default=list)
    gang_ids: Mapped[list[str]] = mapped_column(JSON, default=list)
    sections_invoked: Mapped[list[str]] = mapped_column(JSON, default=list)
    summary: Mapped[str] = mapped_column(Text)
    complaint_description: Mapped[str] = mapped_column(Text)
    investigation_notes: Mapped[str] = mapped_column(Text)


class Transaction(Base):
    __tablename__ = "transactions"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    from_account_id: Mapped[str] = mapped_column(ForeignKey("bank_accounts.id"))
    to_account_id: Mapped[str] = mapped_column(ForeignKey("bank_accounts.id"))
    amount: Mapped[float] = mapped_column(Float)
    transaction_type: Mapped[str] = mapped_column(String(128))
    channel: Mapped[str] = mapped_column(String(64))
    linked_offender_id: Mapped[str] = mapped_column(ForeignKey("offenders.id"))
    linked_organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"))
    narration: Mapped[str] = mapped_column(String(255))
    suspicion_score: Mapped[float] = mapped_column(Float)


class WitnessStatement(Base):
    __tablename__ = "witness_statements"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    fir_id: Mapped[str] = mapped_column(ForeignKey("firs.id"), index=True)
    witness_name: Mapped[str] = mapped_column(String(255))
    statement_timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    location_id: Mapped[str] = mapped_column(ForeignKey("locations.id"))
    credibility_score: Mapped[float] = mapped_column(Float)
    statement: Mapped[str] = mapped_column(Text)


class AudioTranscript(Base):
    __tablename__ = "audio_transcripts"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    call_record_id: Mapped[str] = mapped_column(String(32), index=True)
    transcript_type: Mapped[str] = mapped_column(String(64))
    language: Mapped[str] = mapped_column(String(32))
    transcript: Mapped[str] = mapped_column(Text)
    crime_relevance_score: Mapped[float] = mapped_column(Float)


class Investigation(Base):
    __tablename__ = "investigations"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    fir_id: Mapped[str] = mapped_column(ForeignKey("firs.id"), unique=True)
    lead_summary: Mapped[str] = mapped_column(Text)
    similarity_cluster: Mapped[str] = mapped_column(String(64))
    ai_summary: Mapped[str] = mapped_column(Text)
    recommended_actions: Mapped[list[str]] = mapped_column(JSON, default=list)


class CaseTimeline(Base):
    __tablename__ = "case_timelines"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    fir_id: Mapped[str] = mapped_column(ForeignKey("firs.id"), index=True)
    events: Mapped[list[dict]] = mapped_column(JSON, default=list)
    playback_ready: Mapped[bool] = mapped_column(Boolean, default=True)


class RiskScore(Base):
    __tablename__ = "risk_scores"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    offender_id: Mapped[str] = mapped_column(ForeignKey("offenders.id"), index=True)
    risk_score: Mapped[int] = mapped_column(Integer)
    risk_band: Mapped[str] = mapped_column(String(32))
    explanation: Mapped[str] = mapped_column(Text)
    factors: Mapped[dict] = mapped_column(JSON, default=dict)


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    category: Mapped[str] = mapped_column(String(128), index=True)
    severity: Mapped[str] = mapped_column(String(32), index=True)
    title: Mapped[str] = mapped_column(String(255))
    message: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    related_entity_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    metadata_json: Mapped[dict] = mapped_column(JSON, default=dict)
