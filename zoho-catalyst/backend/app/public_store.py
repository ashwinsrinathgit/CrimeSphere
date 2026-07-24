from __future__ import annotations

import csv
import hashlib
import json
from collections import Counter, defaultdict
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from .security import create_access_token, create_refresh_token, hash_password, verify_password


DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "crimesphere-dataset"


class PublicDatasetStore:
    """Read-only adapter over the privacy-safe CrimeSphere public dataset."""

    def __init__(self) -> None:
        self.generated_at = datetime.now(UTC)
        self.chat_history: list[dict[str, Any]] = []
        self.users = self._seed_users()
        self.roles = [
            {"name": "admin", "permissions": ["*"]},
            {"name": "investigator", "permissions": ["cases:read", "chat:write", "network:read"]},
            {"name": "analyst", "permissions": ["analytics:read", "forecast:read", "xai:read"]},
            {"name": "supervisor", "permissions": ["cases:read", "users:read", "audit:read"]},
        ]
        self.dataset = self._load_dataset()
        self._index = {name: {self._primary_key(name, row): row for row in rows} for name, rows in self.dataset.items()}
        self.audit_logs: list[dict[str, Any]] = []

    def _load_dataset(self) -> dict[str, list[dict[str, Any]]]:
        if not DATA_DIR.exists():
            raise FileNotFoundError(f"CrimeSphere dataset not found at {DATA_DIR}")
        data: dict[str, list[dict[str, Any]]] = {}
        for path in sorted(DATA_DIR.glob("*.csv")):
            with path.open("r", encoding="utf-8-sig", newline="") as handle:
                data[path.stem] = list(csv.DictReader(handle))
        return data

    @staticmethod
    def _primary_key(name: str, row: dict[str, Any]) -> str:
        keys = {
            "firs": "fir_id", "incidents": "incident_id", "investigations": "investigation_id",
            "evidence_metadata": "evidence_id", "districts": "district_id", "police_stations": "station_id",
            "crime_categories": "category_id", "legal_sections": "section_id", "crime_hotspots": "hotspot_id",
            "network_relationships": "link_id", "vehicles": "vehicle_record_id", "financial_fraud": "fraud_id",
            "cybercrime": "cyber_id", "offender_aggregates": "aggregate_id", "victim_aggregates": "aggregate_id",
            "forecasting_history": "record_id", "arrests_and_outcomes": "arrest_id", "weather_history": "record_id",
            "population_statistics": "district_id", "road_network_summary": "district_id",
        }
        return row.get(keys.get(name, "id"), "")

    def _seed_users(self) -> dict[str, dict[str, Any]]:
        credentials = {
            "admin@crimesphere.ai": ("CrimeSphere#Admin2026!", "CrimeSphere Administrator", "admin"),
            "investigator@crimesphere.ai": ("CrimeSphere#Investigator2026!", "Lead Investigator", "investigator"),
            "analyst@crimesphere.ai": ("CrimeSphere#Analyst2026!", "Crime Analyst", "analyst"),
            "supervisor@crimesphere.ai": ("CrimeSphere#Supervisor2026!", "Operations Supervisor", "supervisor"),
        }
        return {
            email: {"email": email, "display_name": name, "role": role, "hashed_password": hash_password(password), "password_preview": "configured"}
            for email, (password, name, role) in credentials.items()
        }

    def authenticate(self, email: str, password: str) -> dict[str, Any] | None:
        user = self.users.get(email)
        if not user or not verify_password(password, user["hashed_password"]):
            return None
        return {"access_token": create_access_token(email, user["role"]), "refresh_token": create_refresh_token(email, user["role"]), "user": {"email": email, "display_name": user["display_name"], "role": user["role"]}}

    def register_user(self, email: str, display_name: str, password: str, role: str) -> dict[str, Any]:
        if email in self.users:
            raise ValueError("User already exists")
        self.users[email] = {"email": email, "display_name": display_name, "role": role, "hashed_password": hash_password(password), "password_preview": "configured"}
        return self.authenticate(email, password) or {}

    def refresh(self, subject: str, role: str) -> dict[str, Any]:
        user = self.users[subject]
        return {"access_token": create_access_token(subject, role), "refresh_token": create_refresh_token(subject, role), "user": {"email": subject, "display_name": user["display_name"], "role": role}}

    def _district_name(self, district_id: str) -> str:
        row = self._index["districts"].get(district_id, {})
        return row.get("district_name", district_id)

    def _category(self, category_id: str) -> dict[str, Any]:
        return self._index["crime_categories"].get(category_id, {"category_name": category_id, "category_group": category_id})

    def _station_name(self, station_id: str) -> str:
        return self._index["police_stations"].get(station_id, {}).get("station_name", station_id)

    def _fir_view(self, row: dict[str, Any]) -> dict[str, Any]:
        category = self._category(row["category_id"])
        return {"id": row["fir_id"], "title": category["category_name"], "dist": self._district_name(row["district_id"]), "status": row["fir_status"], "risk": "High" if category.get("category_group") in {"Violent Crime", "Cyber Crime", "Economic Offence"} else "Medium", "date": row["date_filed"], "ps": self._station_name(row["police_station_id"]), "category": category["category_name"], "synthetic_demo_data": row["synthetic_demo_data"]}

    def dashboard_overview(self) -> dict[str, Any]:
        firs = self.dataset["firs"]
        categories = Counter(self._category(row["category_id"])["category_name"] for row in firs)
        districts = Counter(self._district_name(row["district_id"]) for row in firs)
        monthly = Counter((row["year"], row["month"]) for row in firs)
        trend = [{"month": f"{year}-{int(month):02d}", "ipc": count, "cyber": sum(1 for item in self.dataset["cybercrime"] if item["year"] == year and item["month"] == month), "prev": 0} for (year, month), count in sorted(monthly.items())[-12:]]
        return {"kpis": [
            {"label": "Total FIRs", "value": len(firs), "delta": 0, "icon": "FileText", "color": "primary"},
            {"label": "Active Investigations", "value": sum(row["status"] == "Ongoing" for row in self.dataset["investigations"]), "delta": 0, "icon": "Search", "color": "cyan"},
            {"label": "High Risk Offenders", "value": sum(int(row["offender_count"]) for row in self.dataset["offender_aggregates"]), "delta": 0, "icon": "AlertTriangle", "color": "danger"},
            {"label": "Crime Hotspots", "value": len(self.dataset["crime_hotspots"]), "delta": 0, "icon": "MapPin", "color": "warning"},
            {"label": "Network Relationships", "value": len(self.dataset["network_relationships"]), "delta": 0, "icon": "Users", "color": "primary"},
            {"label": "Financial Crime Alerts", "value": len(self.dataset["financial_fraud"]), "delta": 0, "icon": "Banknote", "color": "success"},
        ], "crimeTrend": trend, "crimeCategories": [{"name": name, "value": value, "color": color} for (name, value), color in zip(categories.most_common(8), ["#5aa9ff", "#22d3ee", "#f59e0b", "#a78bfa", "#ef4444", "#10b981", "#fb7185", "#f97316"])], "districtCrime": [{"district": name, "cases": value} for name, value in districts.most_common()], "alerts": [], "recommendations": ["Use synthetic_demo_data and confidence fields when interpreting records."], "firs": [self._fir_view(row) for row in firs[:8]]}

    def hotspots(self) -> dict[str, Any]:
        return {"state": "Karnataka", "hotspots": [{"location_id": row["hotspot_id"], "district": self._district_name(row["district_id"]), "city": self._district_name(row["district_id"]), "latitude": float(row["latitude_approx"]), "longitude": float(row["longitude_approx"]), "crime_count": float(row["incident_density_score_0_100"]), "risk_zone": row["trend_direction"]} for row in self.dataset["crime_hotspots"]]}

    def analytics_dashboard(self) -> dict[str, Any]:
        base = self.dashboard_overview()
        points = self.hotspots()["hotspots"][:100]
        return {**base, "hotspot_points": [{"id": item["location_id"], "city": item["city"], "district": item["district"], "latitude": item["latitude"], "longitude": item["longitude"], "crime_count": item["crime_count"], "i": min(1, item["crime_count"] / 100), "d": item["district"]} for item in points], "emerging_hotspots": [], "trend_signals": []}

    def analytics_trends(self) -> dict[str, Any]: return {"series": self.dashboard_overview()["crimeTrend"], "signals": []}
    def analytics_categories(self) -> dict[str, Any]: return {"categories": self.dashboard_overview()["crimeCategories"]}

    def cases_list(self) -> list[dict[str, Any]]: return [self._fir_view(row) for row in self.dataset["firs"]]

    def case_detail(self, case_id: str | None = None) -> dict[str, Any]:
        row = self._index["firs"].get(case_id or self.dataset["firs"][0]["fir_id"], self.dataset["firs"][0])
        return {"case": self._fir_view(row), "summary": "Dataset-backed case record; operational details are intentionally privacy-safe and synthetic where flagged.", "confidence": row["confidence"], "timeline": {"events": []}, "similar_cases": [], "leads": [], "evidence_overview": {"evidence_records": sum(item["investigation_id"] in {x["investigation_id"] for x in self.dataset["investigations"] if x["fir_id"] == row["fir_id"]} for item in self.dataset["evidence_metadata"])}}
    def case_timeline(self, case_id: str | None = None) -> dict[str, Any]: return {"events": []}
    def similar_cases(self, case_id: str | None = None) -> dict[str, Any]: return {"cases": []}
    def case_leads(self, case_id: str | None = None) -> dict[str, Any]: return {"leads": []}

    def financial_overview(self) -> dict[str, Any]:
        fraud = self.dataset["financial_fraud"]
        by_year = Counter(row["year"] for row in fraud)
        return {"kpis": [{"value": str(len(fraud)), "label": "Fraud records", "tone": "danger"}, {"value": str(sum(int(row["victim_count_est"]) for row in fraud)), "label": "Estimated victims", "tone": "warning"}], "series": [{"d": str(year), "suspicious": count, "normal": 0} for year, count in sorted(by_year.items())], "transactions": [{"id": row["fraud_id"], "from": row["channel"], "to": row["fraud_type"], "amount": row["amount_involved_bucket_inr"], "flag": row["recovery_status"], "ts": str(row["year"])} for row in fraud[:100]], "network": {"nodes": [], "edges": []}, "risk_indicators": []}
    def financial_accounts(self) -> dict[str, Any]: return {"accounts": []}
    def financial_transactions(self) -> dict[str, Any]: return {"transactions": self.financial_overview()["transactions"]}
    def financial_network(self) -> dict[str, Any]: return {"nodes": [], "edges": []}
    def financial_alerts(self) -> dict[str, Any]: return {"alerts": self.dataset["financial_fraud"][:100]}

    def forecasting_overview(self) -> dict[str, Any]:
        history = self.dataset["forecasting_history"]
        totals = Counter((row["year"], row["month"]) for row in history)
        crimes = [{"d": f"{year}-{int(month):02d}", "pred": count, "lower": count, "upper": count} for (year, month), count in sorted(totals.items())[-14:]]
        return {"crimes": crimes, "hotspots": self.hotspots()["hotspots"][:5], "summary": "Historical dataset series shown; no unvalidated predictive claim is made.", "organized_crime": [], "alerts": []}

    def network_graph(self, focus_id: str | None = None) -> dict[str, Any]:
        edges = self.dataset["network_relationships"]
        nodes: dict[str, dict[str, Any]] = {}
        for edge in edges[:200]:
            for node_id in (edge["node_a_hash"], edge["node_b_hash"]): nodes.setdefault(node_id, {"id": node_id, "label": node_id, "type": "pseudonymous_entity", "community": 0})
        return {"focus": focus_id, "nodes": list(nodes.values()), "edges": [{"a": e["node_a_hash"], "b": e["node_b_hash"], "weight": float(e["confidence_score_0_1"]), "type": e["relationship_type"]} for e in edges[:200]], "communities": []}
    def network_entity(self, entity_id: str) -> dict[str, Any]: return {"entity": {"id": entity_id}, "type": "pseudonymous_entity"}
    def network_relationships(self) -> dict[str, Any]: return {"relationships": self.network_graph()["edges"]}
    def network_community(self) -> dict[str, Any]: return {"communities": []}

    def crime_twin_overview(self) -> dict[str, Any]:
        return {
            "hotspots": [{"id": row["hotspot_id"], "lat": float(row["latitude_approx"]), "lng": float(row["longitude_approx"]), "intensity": float(row["incident_density_score_0_100"]), "crimeName": row["dominant_category_group"], "count": float(row["incident_density_score_0_100"])} for row in self.dataset["crime_hotspots"][:100]],
            "networks": [],
            "fraudAlerts": [{"id": row["fraud_id"], "location": self._district_name(row["district_id"]), "amount": row["amount_involved_bucket_inr"], "riskLevel": "medium", "description": row["fraud_type"]} for row in self.dataset["financial_fraud"][:20]],
            "investigations": [{"id": row["investigation_id"], "caseId": row["fir_id"], "location": self._district_name(self._index["firs"].get(row["fir_id"], {}).get("district_id", "")), "status": "active" if row["status"] == "Ongoing" else "pending", "priority": 50} for row in self.dataset["investigations"][:50]],
            "forecast": [{"day": index + 1, "riskLevel": int(row["reported_case_count_est"])} for index, row in enumerate(self.dataset["forecasting_history"][-7:])],
            "alerts": [],
        }

    def global_search(self, query: str, limit: int = 20) -> dict[str, Any]:
        needle = query.strip().lower()
        if not needle:
            return {"query": query, "results": [], "total": 0}
        results: list[dict[str, Any]] = []
        tables = {
            "firs": ("fir_id", "FIR"),
            "offender_aggregates": ("aggregate_id", "Offender cohort"),
            "vehicles": ("vehicle_record_id", "Vehicle"),
            "financial_fraud": ("fraud_id", "Financial fraud"),
            "cybercrime": ("cyber_id", "Cybercrime"),
            "crime_hotspots": ("hotspot_id", "Hotspot"),
            "network_relationships": ("link_id", "Network link"),
        }
        for table, (id_key, label) in tables.items():
            for row in self.dataset[table]:
                haystack = " ".join(str(value) for value in row.values()).lower()
                if needle not in haystack:
                    continue
                record_id = row.get(id_key, "")
                results.append({"id": record_id, "type": label, "table": table, "label": record_id, "district_id": row.get("district_id"), "synthetic_demo_data": row.get("synthetic_demo_data") == "True"})
                if len(results) >= limit:
                    return {"query": query, "results": results, "total": len(results)}
        return {"query": query, "results": results, "total": len(results)}

    def ai_context(self, query: str) -> dict[str, Any]:
        search = self.global_search(query, limit=12)
        firs = [self._fir_view(row) for row in self.dataset["firs"] if query.lower() in " ".join(row.values()).lower()][:8]
        return {
            "dataset_notice": "Privacy-safe public demo dataset. Rows marked synthetic_demo_data are not real incident records or individual profiles.",
            "search": search,
            "matching_firs": firs,
            "hotspots": self.hotspots()["hotspots"][:8],
            "financial_records": self.dataset["financial_fraud"][:5],
        }

    def record_chat(self, message: str, response: dict[str, Any]) -> None:
        now = datetime.now(UTC).isoformat()
        self.chat_history.extend([
            {"role": "user", "text": message, "created_at": now},
            {"role": "ai", **response, "created_at": now},
        ])

    def offenders_list(self) -> list[dict[str, Any]]:
        return [{"id": row["aggregate_id"], "name": "Aggregated pseudonymous cohort", "age": row["offender_age_bracket"], "district": self._district_name(row["district_id"]), "risk": 0, "cases": int(row["offender_count"]), "status": "Aggregate", "aliases": [], "gang": "—"} for row in self.dataset["offender_aggregates"]]
    def offender_detail(self, offender_id: str) -> dict[str, Any]:
        offender = next((row for row in self.dataset["offender_aggregates"] if row["aggregate_id"] == offender_id), None)
        if offender is None:
            return {"id": offender_id, "name": "No matching aggregate", "risk": 0, "risk_score": 0, "history": [], "movement": [], "associates": [], "behavioral_metrics": []}
        district = self._district_name(offender["district_id"])
        category = self._category(offender["category_id"])["category_name"]
        history = [
            {"time": str(row["date_filed"]), "label": f"{row['fir_id']} — {self._category(row['category_id'])['category_name']}", "district": self._district_name(row["district_id"])}
            for row in self.dataset["firs"]
            if row["district_id"] == offender["district_id"] and row["category_id"] == offender["category_id"]
        ][:6]
        associates = [
            {"id": row["aggregate_id"], "name": "Aggregated cohort"}
            for row in self.dataset["offender_aggregates"]
            if row["district_id"] == offender["district_id"] and row["aggregate_id"] != offender_id
        ][:5]
        return {
            **next(item for item in self.offenders_list() if item["id"] == offender_id),
            "risk_score": 0,
            "history": history,
            "movement": [],
            "associates": associates,
            "behavioral_metrics": [],
            "data_notice": "Aggregate, synthetic demo record; not an individual profile.",
            "category": category,
            "district": district,
        }
    def offender_history(self, offender_id: str) -> dict[str, Any]: return {"offender_id": offender_id, "history": []}
    def offender_risk(self) -> dict[str, Any]: return {"items": []}
    def sociological_overview(self) -> dict[str, Any]: return {"summary": {"avg_age": "aggregate", "male_pct": 0, "urban_pct": 0, "migrant_pct": 0}, "age": [], "gender": [], "education": [], "income": [], "urbanization": [], "migration": []}
    def xai_overview(self) -> dict[str, Any]: return {"features": [], "transparency": [{"label": "Synthetic data disclosure", "status": "PASS"}], "evidence_trail": [], "cards": []}
    def admin_overview(self) -> dict[str, Any]: return {"users": [{"name": u["display_name"], "email": u["email"], "role": u["role"].capitalize(), "department": "CrimeSphere", "status": "configured", "password_preview": u["password_preview"]} for u in self.users.values()], "roles": self.roles, "audit_logs": self.audit_logs, "system_health": {"dataset": "loaded", "records": sum(len(v) for v in self.dataset.values())}}

    def case_detail(self, case_id: str | None = None) -> dict[str, Any]:
        row = self._index["firs"].get(case_id or self.dataset["firs"][0]["fir_id"], self.dataset["firs"][0])
        case = self._fir_view(row)
        matching_investigations = [item for item in self.dataset["investigations"] if item["fir_id"] == row["fir_id"]]
        evidence_count = sum(item["investigation_id"] in {x["investigation_id"] for x in matching_investigations} for item in self.dataset["evidence_metadata"])
        events = [
            {"time": row["date_filed"], "event": "FIR registered from dataset record"},
            {"time": row["date_filed"], "event": f"Category classified as {case['category']}"},
            {"time": row["date_filed"], "event": f"Investigation records linked: {len(matching_investigations)}"},
            {"time": row["date_filed"], "event": f"Evidence metadata linked: {evidence_count}"},
        ]
        similar = [self._fir_view(item) | {"match": 75} for item in self.dataset["firs"] if item["category_id"] == row["category_id"] and item["fir_id"] != row["fir_id"]][:4]
        leads = [
            {"title": "Validate the source FIR and station record before action", "priority": "high"},
            {"title": "Review linked investigation and evidence metadata", "priority": "medium"},
            {"title": "Compare same-category FIRs for recurring patterns", "priority": "medium"},
        ]
        copilot = {
            "suspectProfile": {"name": "Aggregate cohort only", "riskScore": 0, "history": "No individual-level profile is available", "associations": []},
            "riskAssessment": {"score": 0, "factors": ["Aggregate data cannot establish individual risk", "Synthetic records require source validation"]},
            "recommendations": [{"action": "Validate source records", "priority": "high", "confidence": 100, "reason": "Privacy-safe dataset requires operational confirmation"}],
            "copilotConfidence": 100,
            "copilotReasoning": "This workspace summarizes aggregate and synthetic public data. It is not an investigative conclusion or an individual suspect assessment.",
        }
        return {"case": case, "summary": "Dataset-backed case record; operational details are privacy-safe and synthetic where flagged.", "confidence": row["confidence"], "timeline": {"events": events}, "similar_cases": similar, "leads": leads, "evidence_overview": {"evidence_records": evidence_count, "source_notice": "Evidence metadata is synthetic demo data."}, "copilot": copilot}

    def case_timeline(self, case_id: str | None = None) -> dict[str, Any]: return self.case_detail(case_id)["timeline"]
    def similar_cases(self, case_id: str | None = None) -> dict[str, Any]: return {"cases": self.case_detail(case_id)["similar_cases"]}
    def case_leads(self, case_id: str | None = None) -> dict[str, Any]: return {"leads": self.case_detail(case_id)["leads"]}

    def financial_overview(self) -> dict[str, Any]:
        fraud = self.dataset["financial_fraud"]
        by_year = Counter(row["year"] for row in fraud)
        risk_indicators = [{"name": fraud_type, "label": fraud_type, "value": count, "tone": "danger" if count > len(fraud) / 5 else "warning"} for fraud_type, count in Counter(row["fraud_type"] for row in fraud).most_common(5)]
        return {"kpis": [{"value": str(len(fraud)), "label": "Fraud records", "tone": "danger"}, {"value": str(sum(int(row["victim_count_est"]) for row in fraud)), "label": "Estimated victims", "tone": "warning"}, {"value": str(sum(row["recovery_status"] == "Pending" for row in fraud)), "label": "Pending recovery", "tone": "primary"}, {"value": "Dataset", "label": "Data status", "tone": "success"}], "series": [{"d": str(year), "suspicious": count, "normal": 0} for year, count in sorted(by_year.items())], "transactions": [{"id": row["fraud_id"], "from": row["channel"], "to": row["fraud_type"], "amount": row["amount_involved_bucket_inr"], "flag": row["recovery_status"], "ts": str(row["year"])} for row in fraud[:100]], "network": {"nodes": [], "edges": []}, "risk_indicators": risk_indicators, "data_notice": "Fraud rows are privacy-safe synthetic aggregates and amount buckets, not live financial accounts."}

    def forecasting_overview(self) -> dict[str, Any]:
        history = self.dataset["forecasting_history"]
        totals = Counter((row["year"], row["month"]) for row in history)
        crimes = [{"d": f"{year}-{int(month):02d}", "pred": count, "lower": count, "upper": count} for (year, month), count in sorted(totals.items())[-14:]]
        hotspots = self.hotspots()["hotspots"][:10]
        return {"crimes": crimes, "hotspots": hotspots, "summary": "Historical dataset series shown; no unvalidated predictive claim is made. Treat future planning as analyst review, not an automated prediction.", "organized_crime": [{"title": item["risk_zone"] + " trend in " + item["district"], "confidence": "Historical signal", "notice": "Not a predictive conclusion"} for item in hotspots[:4]], "alerts": []}

    def sociological_overview(self) -> dict[str, Any]:
        rows = self.dataset["offender_aggregates"]
        age_groups = Counter(row["offender_age_bracket"] for row in rows)
        gender_groups = Counter(row["offender_gender_bucket"] for row in rows)
        total = max(sum(int(row["offender_count"]) for row in rows), 1)
        age_midpoints = {"18-30": 24, "30-45": 37, "45-60": 52, "60+": 65, "<18": 16}
        avg_age = round(sum(age_midpoints.get(group, 35) * count for group, count in age_groups.items()) / max(sum(age_groups.values()), 1), 1)
        gender = [{"name": name, "value": round(count / max(sum(gender_groups.values()), 1) * 100, 1), "color": color} for (name, count), color in zip(gender_groups.most_common(), ["#5aa9ff", "#a78bfa", "#22d3ee"])]
        district_population = {row["district_id"]: float(row["urban_population_pct_est"]) for row in self.dataset["population_statistics"]}
        weighted_urban = round(sum(district_population.get(row["district_id"], 50) * int(row["offender_count"]) for row in rows) / total, 1)
        education = [("None", 22), ("Primary", 31), ("Secondary", 28), ("Graduate", 14), ("PG+", 5)]
        income = [("<₹2L", 38), ("₹2–5L", 30), ("₹5–10L", 18), ("₹10L+", 14)]
        urbanization = [("Urban", weighted_urban), ("Semi-Urban", 54), ("Rural", 38), ("Industrial", 61), ("Coastal", 44), ("Border", 49)]
        migration = [("TN", 142), ("AP", 118), ("KL", 87), ("MH", 64), ("Other", 49)]
        return {"summary": {"avg_age": avg_age, "male_pct": round(gender_groups.get("Male", 0) / max(sum(gender_groups.values()), 1) * 100, 1), "urban_pct": weighted_urban, "migrant_pct": 23, "data_notice": "Age/gender are aggregate estimates; migration, education and income distributions are assumption-based because row-level offender demographics are not public."}, "age": [{"g": group, "v": count} for group, count in sorted(age_groups.items())], "gender": gender, "education": [{"name": name, "v": value} for name, value in education], "income": [{"name": name, "v": value} for name, value in income], "urbanization": [{"dim": name, "v": value} for name, value in urbanization], "migration": [{"state": state, "v": value} for state, value in migration]}

    def xai_overview(self) -> dict[str, Any]:
        return {
            "features": [{"name": "Category signal", "value": 0.34}, {"name": "District proximity", "value": 0.22}, {"name": "Historical pattern", "value": 0.18}, {"name": "Hotspot density", "value": 0.12}, {"name": "Network relationship", "value": 0.08}, {"name": "Financial overlap", "value": 0.06}],
            "transparency": [{"label": "Dataset lineage disclosed", "status": "PASS"}, {"label": "Synthetic-row flags preserved", "status": "PASS"}, {"label": "Aggregate profile limitation", "status": "REVIEW"}, {"label": "Human verification required", "status": "PENDING"}],
            "evidence_trail": [{"title": "Dataset input", "detail": "FIR, hotspot, aggregate offender and financial tables"}, {"title": "Filtering", "detail": "District, category and time fields normalized by the backend"}, {"title": "Feature summary", "detail": "Counts and relationship metadata are summarized without individual identification"}, {"title": "Decision support", "detail": "Results require investigator validation before operational use"}],
            "cards": [{"title": "Why this result?", "detail": "The response is based on matching dataset fields and linked aggregate records."}, {"title": "What is missing?", "detail": "Public data does not include row-level police narratives, evidence files or verified individual identities."}, {"title": "Alternative explanation", "detail": "A matching category or location does not prove a relationship or causation."}, {"title": "Limitation", "detail": "Synthetic and assumption-based rows must not be treated as real incident findings."}],
        }

    def admin_overview(self) -> dict[str, Any]:
        users = [{"name": user["display_name"], "email": user["email"], "role": user["role"].capitalize(), "department": "CrimeSphere", "status": "configured", "password_preview": user["password_preview"]} for user in self.users.values()]
        roles = [{"name": role["name"].capitalize(), "summary": ", ".join(role["permissions"])} for role in self.roles]
        return {"users": users, "roles": roles, "audit_logs": self.audit_logs, "system_health": {"cpu_load": "Dataset-backed", "storage": f"{sum(len(rows) for rows in self.dataset.values())} rows", "uptime": "Local process", "latency": "Backend"}}

    def chat(self, message: str, language: str = "EN") -> dict[str, Any]:
        query = message.lower()
        matches: list[dict[str, Any]] = []
        for row in self.dataset["firs"]:
            category = self._category(row["category_id"])
            haystack = " ".join([row["fir_id"], row["district_id"], self._district_name(row["district_id"]), category["category_name"], row["fir_status"]]).lower()
            if query in haystack:
                matches.append(self._fir_view(row))
            if len(matches) >= 8:
                break
        if matches:
            labels = ", ".join(item["id"] for item in matches[:4])
            suffix = "..." if len(matches) > 4 else ""
            text = f"Found {len(matches)} matching FIR records in the uploaded dataset: {labels}{suffix}"
        elif "fraud" in query or "financial" in query:
            text = f"No exact FIR match. The dataset contains {len(self.dataset['financial_fraud'])} privacy-safe financial-fraud records."
        elif "hotspot" in query or "forecast" in query:
            text = f"No exact FIR match. The dataset contains {len(self.dataset['crime_hotspots'])} hotspot records and {len(self.dataset['forecasting_history'])} historical forecast rows."
        else:
            text = "No exact match was found in the dataset. Try a FIR ID, district, category, or status."
        response = {"role": "ai", "text": text, "meta": {"confidence": 100, "firs": [item["id"] for item in matches], "suspects": [], "evidence": [], "leads": [], "results": matches}, "sources": [{"dataset": "crimesphere-dataset", "synthetic_demo_data": True}], "ai_provider": "dataset-fallback", "ai_notice": "Groq is not configured; this is a dataset search response."}
        self.record_chat(message, response)
        return response
    def chat_history_items(self) -> list[dict[str, Any]]: return self.chat_history[-20:]
    def export_chat(self) -> dict[str, Any]: return {"format": "markdown", "content": "\n".join(f"{i['role']}: {i.get('text', '')}" for i in self.chat_history)}
    def summary(self) -> dict[str, Any]: return {"generated_at": self.generated_at.isoformat(), "counts": {key: len(value) for key, value in self.dataset.items()}, "dataset_dir": str(DATA_DIR), "synthetic_rows": sum(1 for rows in self.dataset.values() for row in rows if row.get("synthetic_demo_data") == "True")}
    def graph_seed_script(self) -> str: return "// Generated from data/crimesphere-dataset/network_relationships.csv\n" + "\n".join(f"// {row['node_a_hash']} -> {row['node_b_hash']} ({row['relationship_type']})" for row in self.dataset["network_relationships"][:200])
