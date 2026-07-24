from __future__ import annotations

import hashlib
import math
import random
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Any

from .security import create_access_token, create_refresh_token, hash_password, verify_password


DISTRICT_CITIES: dict[str, list[tuple[str, float, float]]] = {
    "Bengaluru Urban": [("Bengaluru", 12.9716, 77.5946), ("Indiranagar", 12.9784, 77.6408), ("HSR Layout", 12.9116, 77.6474)],
    "Bengaluru Rural": [("Devanahalli", 13.2433, 77.7138), ("Doddaballapura", 13.2945, 77.5378)],
    "Mysuru": [("Mysuru", 12.2958, 76.6394), ("Vijayanagar", 12.3292, 76.6160)],
    "Mangaluru": [("Mangaluru", 12.9141, 74.8560), ("Bunder", 12.8719, 74.8422)],
    "Hubballi": [("Hubballi", 15.3647, 75.1240), ("Gokul Road", 15.3921, 75.0894)],
    "Belagavi": [("Belagavi", 15.8497, 74.4977), ("Gokak", 16.1690, 74.8239)],
    "Kalaburagi": [("Kalaburagi", 17.3297, 76.8343), ("MB Nagar", 17.3258, 76.8412)],
    "Tumakuru": [("Tumakuru", 13.3409, 77.1010), ("Sira", 13.7413, 76.9045)],
    "Shivamogga": [("Shivamogga", 13.9299, 75.5681), ("Bhadravati", 13.8485, 75.7050)],
    "Ballari": [("Ballari", 15.1394, 76.9214), ("Hospet", 15.2695, 76.3871)],
    "Vijayapura": [("Vijayapura", 16.8302, 75.7100), ("Indi", 17.1774, 75.9526)],
    "Davangere": [("Davangere", 14.4644, 75.9218), ("Harihar", 14.5129, 75.8072)],
    "Raichur": [("Raichur", 16.2076, 77.3463), ("Manvi", 15.9911, 77.0509)],
    "Udupi": [("Udupi", 13.3409, 74.7421), ("Kundapura", 13.6316, 74.6902)],
}

FIRST_NAMES_MALE = [
    "Ravi", "Manjunath", "Suresh", "Anil", "Imran", "Rahul", "Darshan", "Karthik", "Naveen",
    "Sameer", "Aftab", "Faizan", "Vinod", "Prakash", "Harish", "Ajay", "Mahesh", "Raghu",
]
FIRST_NAMES_FEMALE = [
    "Lakshmi", "Pooja", "Ananya", "Kavya", "Bhavana", "Farzana", "Asha", "Deepa", "Sahana",
    "Shreya", "Sneha", "Razia", "Priyanka", "Meghana", "Soumya", "Nisha", "Aarti",
]
SURNAMES = [
    "Kumar", "Gowda", "Naik", "Shetty", "Rao", "Patil", "Reddy", "Khan", "Shaikh", "Mulla",
    "Pawar", "Jadhav", "Kulkarni", "Bhat", "Prabhu", "Ansari", "Sutar", "Nayak",
]
OCCUPATIONS = [
    "Driver", "Farmer", "Student", "Software Engineer", "Teacher", "Nurse", "Mechanic", "Broker",
    "Sales Executive", "Delivery Partner", "Electrician", "Builder", "Tailor", "Accountant",
]
INCOME_CATEGORIES = ["<₹2L", "₹2–5L", "₹5–10L", "₹10L+"]
EDUCATION_LEVELS = ["None", "Primary", "Secondary", "Graduate", "PG+"]
MIGRATION_STATUSES = ["Native Resident", "Inter-District Migrant", "Inter-State Migrant", "Seasonal Migrant"]
CRIME_CATEGORIES = ["Theft", "Burglary", "Assault", "Fraud", "Cybercrime", "Narcotics", "Extortion", "Vehicle Theft", "Homicide", "Kidnapping"]
CRIME_CATEGORY_WEIGHTS = {
    "Theft": 23,
    "Cybercrime": 18,
    "Fraud": 16,
    "Burglary": 12,
    "Assault": 10,
    "Vehicle Theft": 8,
    "Narcotics": 5,
    "Extortion": 4,
    "Kidnapping": 3,
    "Homicide": 1,
}
CASE_PATTERNS = {
    "Theft": ["Jewellery theft", "Commercial theft", "Pickpocketing cluster"],
    "Burglary": ["Balcony forced entry", "Night-time apartment break-in", "House break by latch tampering"],
    "Assault": ["Road rage retaliation", "Pub fight escalation", "Local feud attack"],
    "Fraud": ["Banking fraud", "Ponzi diversion", "Shell vendor fraud"],
    "Cybercrime": ["Remote access scam", "UPI phishing", "Fake job portal fraud"],
    "Narcotics": ["Courier concealment", "Highway handoff", "Coastal supply chain"],
    "Extortion": ["Builder intimidation", "Protection demand", "Debt recovery threats"],
    "Vehicle Theft": ["Parking lift", "Highway diversion", "Parts resale racket"],
    "Homicide": ["Land dispute killing", "Witness silencing", "Gang retaliation"],
    "Kidnapping": ["Ransom relay", "Debt coercion abduction", "Custody dispute capture"],
}
ORG_TYPES = ["Shell Company", "Transport Firm", "Construction Vendor", "Microfinance Society", "Jewellery Broker", "NGO"]
GANG_TYPES = ["Small Criminal Group", "Organized Crime Group", "Fraud Ring", "Cybercrime Gang", "Repeat Offender Network"]
SECTIONS = ["IPC 379", "IPC 420", "IPC 384", "IPC 302", "IPC 365", "IPC 394", "IPC 120B", "IT Act 66C", "IT Act 66D"]
TRANSCRIPT_THEMES = {
    "Fraud": "Caller pressured the victim to share OTP details and routed funds through mule accounts.",
    "Extortion": "Caller threatened physical harm and demanded cash delivery near a highway junction.",
    "Witness": "Witness described suspect clothing, escape direction, and partial vehicle registration.",
    "Investigation": "Officer coordinated tower dump analysis, CCTV pull requests, and suspect questioning.",
}


@dataclass
class EmbeddedDocument:
    id: str
    text: str
    metadata: dict[str, Any]
    embedding: list[float]


class ChromaLikeRepository:
    def __init__(self) -> None:
        self.documents: list[EmbeddedDocument] = []

    def add_document(self, doc_id: str, text: str, metadata: dict[str, Any]) -> None:
        self.documents.append(
            EmbeddedDocument(
                id=doc_id,
                text=text,
                metadata=metadata,
                embedding=self._embed(text),
            )
        )

    def search(self, query: str, limit: int = 5) -> list[EmbeddedDocument]:
        query_embedding = self._embed(query)
        ranked = sorted(
            self.documents,
            key=lambda item: self._cosine_similarity(query_embedding, item.embedding),
            reverse=True,
        )
        return ranked[:limit]

    @staticmethod
    def _embed(text: str) -> list[float]:
        digest = hashlib.sha256(text.encode("utf-8")).digest()
        return [round(((digest[i] / 255.0) * 2) - 1, 4) for i in range(16)]

    @staticmethod
    def _cosine_similarity(a: list[float], b: list[float]) -> float:
        dot = sum(x * y for x, y in zip(a, b))
        norm_a = math.sqrt(sum(x * x for x in a))
        norm_b = math.sqrt(sum(y * y for y in b))
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return dot / (norm_a * norm_b)


class CrimeSphereStore:
    def __init__(self, seed: int = 20260610) -> None:
        self.random = random.Random(seed)
        self.generated_at = datetime.now(UTC)
        self.chat_history: list[dict[str, Any]] = []
        self.vector_repo = ChromaLikeRepository()
        self.roles = self._seed_roles()
        self.permissions = self._seed_permissions()
        self.users = self._seed_users()
        self.audit_logs: list[dict[str, Any]] = []
        self.dataset = self._build_dataset()
        self.indexes = self._build_indexes()
        self._build_vector_documents()
        self._seed_audit_logs()

    def _seed_roles(self) -> list[dict[str, Any]]:
        return [
            {"name": "admin", "permissions": ["*"]},
            {"name": "investigator", "permissions": ["cases:read", "chat:write", "network:read", "offenders:read"]},
            {"name": "analyst", "permissions": ["analytics:read", "sociology:read", "forecast:read", "xai:read"]},
            {"name": "supervisor", "permissions": ["cases:read", "users:read", "audit:read", "alerts:read"]},
        ]

    def _seed_permissions(self) -> list[dict[str, Any]]:
        names = [
            "cases:read", "chat:write", "network:read", "offenders:read", "analytics:read",
            "sociology:read", "forecast:read", "xai:read", "users:read", "audit:read", "alerts:read",
        ]
        return [{"name": name, "description": name.replace(":", " ")} for name in names]

    def _seed_users(self) -> dict[str, dict[str, Any]]:
        credentials = {
            "admin@crimesphere.ai": ("CrimeSphere#Admin2026!", "CrimeSphere Administrator", "admin"),
            "investigator@crimesphere.ai": ("CrimeSphere#Investigator2026!", "Lead Investigator", "investigator"),
            "analyst@crimesphere.ai": ("CrimeSphere#Analyst2026!", "Crime Analyst", "analyst"),
            "supervisor@crimesphere.ai": ("CrimeSphere#Supervisor2026!", "Operations Supervisor", "supervisor"),
        }
        users: dict[str, dict[str, Any]] = {}
        for email, (password, display_name, role) in credentials.items():
            users[email] = {
                "email": email,
                "display_name": display_name,
                "role": role,
                "hashed_password": hash_password(password),
                "password_preview": password,
                "created_at": self.generated_at.isoformat(),
            }
        return users

    def _build_dataset(self) -> dict[str, list[dict[str, Any]]]:
        locations = self._generate_locations(500)
        police_stations = self._generate_police_stations(500, locations)
        officers = self._generate_officers(1000, police_stations)
        organizations = self._generate_organizations(500, locations)
        criminal_groups = self._generate_criminal_groups(500, locations)
        mobile_numbers = self._generate_mobile_numbers(2000)
        bank_accounts = self._generate_bank_accounts(1500, organizations)
        vehicles = self._generate_vehicles(500)
        victims = self._generate_victims(5000, locations, mobile_numbers)
        offenders = self._generate_offenders(2000, locations, mobile_numbers, bank_accounts, vehicles, criminal_groups)
        transactions = self._generate_transactions(1000, bank_accounts, offenders, organizations)
        firs = self._generate_firs(10000, victims, offenders, officers, police_stations, locations, transactions)
        witness_statements = self._generate_witnesses(5000, firs, locations)
        call_records = self._generate_calls(2000, firs, offenders, victims, officers)
        audio_transcripts = self._generate_audio_transcripts(1000, call_records)
        case_timelines = self._generate_timelines(1000, firs, transactions, call_records)
        investigations = self._generate_investigations(1000, firs)
        risk_scores = self._generate_risk_scores(offenders)
        alerts = self._generate_alerts(firs, offenders, transactions)

        self._attach_links(firs, offenders, victims, witness_statements, call_records, case_timelines)

        return {
            "locations": locations,
            "police_stations": police_stations,
            "officers": officers,
            "organizations": organizations,
            "criminal_groups": criminal_groups,
            "mobile_numbers": mobile_numbers,
            "bank_accounts": bank_accounts,
            "vehicles": vehicles,
            "victims": victims,
            "offenders": offenders,
            "transactions": transactions,
            "firs": firs,
            "witness_statements": witness_statements,
            "call_records": call_records,
            "audio_transcripts": audio_transcripts,
            "case_timelines": case_timelines,
            "investigations": investigations,
            "risk_scores": risk_scores,
            "alerts": alerts,
        }

    def _build_indexes(self) -> dict[str, dict[str, dict[str, Any]]]:
        indexes: dict[str, dict[str, dict[str, Any]]] = {}
        for key, items in self.dataset.items():
            if items and "id" in items[0]:
                indexes[key] = {item["id"]: item for item in items}
        return indexes

    def _generate_locations(self, count: int) -> list[dict[str, Any]]:
        area_suffixes = ["Layout", "Nagar", "Extension", "Cross", "Industrial Area", "Camp", "Colony"]
        districts = list(DISTRICT_CITIES.items())
        items = []
        for idx in range(1, count + 1):
            district, cities = districts[(idx - 1) % len(districts)]
            city, lat, lon = cities[self.random.randrange(len(cities))]
            items.append({
                "id": f"LOC-{idx:04d}",
                "district": district,
                "city": city,
                "neighborhood": f"{self.random.randint(1, 18)}th {self.random.choice(area_suffixes)}",
                "latitude": round(lat + self.random.uniform(-0.08, 0.08), 6),
                "longitude": round(lon + self.random.uniform(-0.08, 0.08), 6),
                "urban_rural": "Urban" if "Rural" not in district and self.random.random() > 0.22 else "Rural",
            })
        return items

    def _generate_police_stations(self, count: int, locations: list[dict[str, Any]]) -> list[dict[str, Any]]:
        prefixes = ["Central", "Town", "Rural", "Cyber", "Women", "East", "West", "North", "South", "Market"]
        return [
            {
                "id": f"PS-{idx:04d}",
                "name": f"{locations[idx - 1]['city']} {self.random.choice(prefixes)} Police Station",
                "district": locations[idx - 1]["district"],
                "city": locations[idx - 1]["city"],
                "location_id": locations[idx - 1]["id"],
            }
            for idx in range(1, count + 1)
        ]

    def _generate_officers(self, count: int, stations: list[dict[str, Any]]) -> list[dict[str, Any]]:
        ranks = ["PSI", "SI", "Inspector", "DySP", "ACP"]
        specs = ["Cyber", "Economic Offences", "Organized Crime", "Homicide", "Field Intelligence", "Women Safety"]
        items = []
        for idx in range(1, count + 1):
            gender = "Female" if self.random.random() < 0.22 else "Male"
            items.append({
                "id": f"IO-{idx:04d}",
                "name": self._full_name(gender),
                "rank": self.random.choice(ranks),
                "badge_number": f"KA{self.random.randint(10, 99)}{idx:05d}",
                "police_station_id": stations[(idx - 1) % len(stations)]["id"],
                "specialization": self.random.choice(specs),
            })
        return items

    def _generate_organizations(self, count: int, locations: list[dict[str, Any]]) -> list[dict[str, Any]]:
        items = []
        for idx in range(1, count + 1):
            location = locations[self.random.randrange(len(locations))]
            items.append({
                "id": f"ORG-{idx:04d}",
                "name": f"{location['city']} {self.random.choice(['Prime', 'Silverline', 'Urban', 'Vertex', 'Crescent'])} {self.random.choice(ORG_TYPES)}",
                "organization_type": self.random.choice(ORG_TYPES),
                "location_id": location["id"],
                "risk_flag": self.random.choice(["Low", "Medium", "High"]),
                "known_for": self.random.choice(["Front business", "Cash-intensive operation", "Digital ad laundering", "Transport cover", "Mule coordination"]),
            })
        return items

    def _generate_criminal_groups(self, count: int, locations: list[dict[str, Any]]) -> list[dict[str, Any]]:
        prefixes = ["Coastal", "Kalasipalya", "Sira", "Metro", "Black", "Silent", "Deccan", "Falcon"]
        suffixes = ["Crew", "Syndicate", "Ring", "Collective", "Network", "Axis"]
        items = []
        for idx in range(1, count + 1):
            location = locations[self.random.randrange(len(locations))]
            items.append({
                "id": f"GRP-{idx:04d}",
                "name": f"{self.random.choice(prefixes)} {self.random.choice(suffixes)}",
                "gang_type": GANG_TYPES[(idx - 1) % len(GANG_TYPES)],
                "primary_district": location["district"],
                "primary_location_id": location["id"],
                "speciality": self.random.choice(CRIME_CATEGORIES),
                "threat_level": self.random.choice(["Moderate", "Elevated", "High", "Severe"]),
                "estimated_members": self.random.randint(4, 28),
            })
        return items

    def _generate_mobile_numbers(self, count: int) -> list[dict[str, Any]]:
        providers = ["Jio", "Airtel", "Vi", "BSNL"]
        return [
            {
                "id": f"MOB-{idx:04d}",
                "number": f"+91{self.random.randint(6000000000, 9999999999)}",
                "telecom_provider": self.random.choice(providers),
                "activation_state": self.random.choice(["Active", "Dormant", "Recently Reissued"]),
                "owner_type": "Unassigned",
            }
            for idx in range(1, count + 1)
        ]

    def _generate_bank_accounts(self, count: int, organizations: list[dict[str, Any]]) -> list[dict[str, Any]]:
        bank_names = ["State Bank of India", "Canara Bank", "HDFC Bank", "ICICI Bank", "Axis Bank", "Union Bank of India"]
        ifsc_prefix = ["SBIN", "CNRB", "HDFC", "ICIC", "UTIB", "UBIN"]
        items = []
        for idx in range(1, count + 1):
            org = organizations[self.random.randrange(len(organizations))]
            items.append({
                "id": f"ACC-{idx:04d}",
                "account_number": str(self.random.randint(10**10, 10**12 - 1)),
                "bank_name": self.random.choice(bank_names),
                "ifsc_code": f"{self.random.choice(ifsc_prefix)}0{self.random.randint(1000, 9999)}",
                "branch_city": org["name"].split()[0],
                "linked_organization_id": org["id"] if self.random.random() < 0.35 else None,
                "risk_label": self.random.choice(["Normal", "Watchlisted", "High-Risk"]),
            })
        return items

    def _generate_vehicles(self, count: int) -> list[dict[str, Any]]:
        makes = ["Maruti", "Hyundai", "Honda", "Toyota", "TVS", "Bajaj", "Mahindra"]
        colors = ["White", "Black", "Silver", "Blue", "Red", "Grey"]
        types = ["Motorcycle", "SUV", "Hatchback", "Sedan", "Scooter", "Van"]
        district_codes = ["KA-01", "KA-03", "KA-05", "KA-19", "KA-25", "KA-41"]
        items = []
        for idx in range(1, count + 1):
            items.append({
                "id": f"VEH-{idx:04d}",
                "registration_number": f"{self.random.choice(district_codes)}-{self.random.choice('ABCDEFGHJKLMNPRSTUVWXYZ')}{self.random.choice('ABCDEFGHJKLMNPRSTUVWXYZ')}-{self.random.randint(1000, 9999)}",
                "vehicle_type": self.random.choice(types),
                "make": self.random.choice(makes),
                "color": self.random.choice(colors),
                "status": self.random.choice(["Active", "Under Watch", "Reported Stolen"]),
            })
        return items

    def _generate_victims(self, count: int, locations: list[dict[str, Any]], mobiles: list[dict[str, Any]]) -> list[dict[str, Any]]:
        items = []
        for idx in range(1, count + 1):
            gender = "Female" if self.random.random() < 0.38 else "Male"
            location = locations[self.random.randrange(len(locations))]
            mobile = mobiles[(idx - 1) % len(mobiles)]
            mobile["owner_type"] = "Victim"
            items.append({
                "id": f"VIC-{idx:05d}",
                "name": self._full_name(gender),
                "age": self.random.randint(16, 72),
                "gender": gender,
                "occupation": self.random.choice(OCCUPATIONS),
                "income_category": self.random.choice(INCOME_CATEGORIES),
                "education_level": self.random.choice(EDUCATION_LEVELS),
                "migration_status": self.random.choice(MIGRATION_STATUSES),
                "location_id": location["id"],
                "district": location["district"],
                "city": location["city"],
                "mobile_ids": [mobile["id"]],
            })
        return items

    def _generate_offenders(
        self,
        count: int,
        locations: list[dict[str, Any]],
        mobiles: list[dict[str, Any]],
        bank_accounts: list[dict[str, Any]],
        vehicles: list[dict[str, Any]],
        groups: list[dict[str, Any]],
    ) -> list[dict[str, Any]]:
        items = []
        for idx in range(1, count + 1):
            gender = "Female" if self.random.random() < 0.14 else "Male"
            location = locations[self.random.randrange(len(locations))]
            group = groups[(idx - 1) % len(groups)] if self.random.random() < 0.58 else None
            previous_crimes = self.random.randint(0, 14)
            violence = self.random.randint(0, 5)
            financial = self.random.randint(0, 5)
            risk_score = min(98, previous_crimes * 5 + violence * 8 + financial * 6 + (12 if group else 0) + self.random.randint(6, 18))
            items.append({
                "id": f"OFF-{idx:05d}",
                "name": self._full_name(gender),
                "aliases": [self.random.choice(["RK", "Immu", "Anna", "Lucky", "MG", "Doctor", "Shadow", "Fox"])],
                "age": self.random.randint(18, 64),
                "gender": gender,
                "district": location["district"],
                "city": location["city"],
                "location_id": location["id"],
                "crime_specialization": self.random.choice(CRIME_CATEGORIES),
                "previous_crimes": previous_crimes,
                "violence_indicators": violence,
                "financial_activity_index": financial,
                "risk_score": risk_score,
                "risk_band": "Critical" if risk_score >= 85 else "High" if risk_score >= 70 else "Medium" if risk_score >= 50 else "Low",
                "known_associate_ids": [],
                "gang_id": group["id"] if group else None,
                "mobile_ids": [mobiles[(1200 + idx - 1) % len(mobiles)]["id"]],
                "bank_account_ids": [bank_accounts[(idx - 1) % len(bank_accounts)]["id"]],
                "vehicle_ids": [vehicles[(idx - 1) % len(vehicles)]["id"]] if idx <= 500 else [],
                "behavioral_profile": self.random.choice([
                    "Structured planner with late-night operation pattern.",
                    "Opportunistic actor with local support network.",
                    "Cyber-enabled fraud operator using mule accounts.",
                    "Violence-prone enforcer tied to organized group activity.",
                ]),
                "status": self.random.choice(["Wanted", "Active", "Surveillance", "Bail"]),
                "fir_ids": [],
            })
        by_group: dict[str, list[dict[str, Any]]] = defaultdict(list)
        for offender in items:
            if offender["gang_id"]:
                by_group[offender["gang_id"]].append(offender)
        for members in by_group.values():
            member_ids = [member["id"] for member in members]
            for member in members:
                associates = [candidate for candidate in self.random.sample(member_ids, min(len(member_ids), self.random.randint(1, min(len(member_ids), 5)))) if candidate != member["id"]]
                member["known_associate_ids"] = sorted(set(associates))
        return items

    def _generate_transactions(self, count: int, accounts: list[dict[str, Any]], offenders: list[dict[str, Any]], orgs: list[dict[str, Any]]) -> list[dict[str, Any]]:
        types = ["Money Transfer", "Suspicious Transfer", "Circular Transfer", "Fraud Transaction"]
        channels = ["UPI", "IMPS", "NEFT", "Cash Deposit", "RTGS"]
        items = []
        for idx in range(1, count + 1):
            offender = offenders[self.random.randrange(len(offenders))]
            org = orgs[self.random.randrange(len(orgs))]
            source = accounts[self.random.randrange(len(accounts))]
            target = accounts[self.random.randrange(len(accounts))]
            items.append({
                "id": f"TXN-{idx:05d}",
                "timestamp": self._random_datetime(180).isoformat(),
                "from_account_id": source["id"],
                "to_account_id": target["id"],
                "amount": round(self.random.uniform(25_000, 1_600_000), 2),
                "transaction_type": self.random.choice(types),
                "channel": self.random.choice(channels),
                "linked_offender_id": offender["id"],
                "linked_organization_id": org["id"],
                "narration": self.random.choice(["Consultancy retainer", "Vendor settlement", "Wallet top-up", "Emergency transfer", "Inventory advance"]),
                "suspicion_score": round(self.random.uniform(0.32, 0.98), 2),
            })
        return items

    def _generate_firs(
        self,
        count: int,
        victims: list[dict[str, Any]],
        offenders: list[dict[str, Any]],
        officers: list[dict[str, Any]],
        stations: list[dict[str, Any]],
        locations: list[dict[str, Any]],
        transactions: list[dict[str, Any]],
    ) -> list[dict[str, Any]]:
        items = []
        repeat_offenders = offenders[:380]
        for idx in range(1, count + 1):
            category = self._weighted_crime_category()
            pattern = self.random.choice(CASE_PATTERNS[category])
            location = locations[self.random.randrange(len(locations))]
            station = stations[(idx - 1) % len(stations)]
            officer = officers[self.random.randrange(len(officers))]
            victim_ids = [victim["id"] for victim in self.random.sample(victims, self.random.randint(1, 2))]
            pool = repeat_offenders if idx % 4 == 0 else offenders
            offender_set = self.random.sample(pool, self.random.randint(1, 3))
            incident = self._random_datetime(220)
            linked_transactions = [transaction["id"] for transaction in self.random.sample(transactions, self.random.randint(0, 2))] if category in {"Fraud", "Cybercrime", "Extortion"} else []
            title = f"{pattern} in {location['city']}"
            items.append({
                "id": f"FIR-{idx:05d}",
                "fir_number": f"{location['district'][:3].upper()}/{incident.year}/{idx:05d}",
                "crime_category": category,
                "sub_category": pattern,
                "filing_timestamp": (incident + timedelta(minutes=self.random.randint(20, 220))).isoformat(),
                "incident_timestamp": incident.isoformat(),
                "status": self.random.choice(["Active", "Pending", "Closed", "Under Investigation"]),
                "district": location["district"],
                "city": location["city"],
                "location_id": location["id"],
                "police_station_id": station["id"],
                "investigation_officer_id": officer["id"],
                "victim_ids": victim_ids,
                "offender_ids": [item["id"] for item in offender_set],
                "witness_statement_ids": [],
                "linked_transaction_ids": linked_transactions,
                "call_record_ids": [],
                "gang_ids": [item["gang_id"] for item in offender_set if item["gang_id"]],
                "sections_invoked": self.random.sample(SECTIONS, self.random.randint(2, 4)),
                "summary": f"{title} reported with {len(victim_ids)} victim(s) and {len(offender_set)} suspect(s).",
                "complaint_description": f"Complainant reported {pattern.lower()} near {location['neighborhood']}, {location['city']} with suspected loss and CCTV leads.",
                "investigation_notes": f"Investigating officer {officer['name']} flagged MO similarity and initiated field intelligence checks for {category.lower()} pattern.",
            })
        return items

    def _generate_witnesses(self, count: int, firs: list[dict[str, Any]], locations: list[dict[str, Any]]) -> list[dict[str, Any]]:
        templates = [
            "I saw the suspects circle the lane twice before the incident and one of them used a phone continuously.",
            "The caller demanded money and mentioned a known local gang member by alias.",
            "A white scooter without a front plate was parked near the junction around the incident time.",
            "The victim appeared distressed and said money was transferred to multiple accounts.",
        ]
        items = []
        for idx in range(1, count + 1):
            fir = firs[(idx - 1) % len(firs)]
            items.append({
                "id": f"WIT-{idx:05d}",
                "fir_id": fir["id"],
                "witness_name": self._full_name("Female" if self.random.random() < 0.4 else "Male"),
                "statement_timestamp": self._random_datetime(160).isoformat(),
                "location_id": locations[self.random.randrange(len(locations))]["id"],
                "credibility_score": round(self.random.uniform(0.44, 0.96), 2),
                "statement": self.random.choice(templates),
            })
        return items

    def _generate_calls(self, count: int, firs: list[dict[str, Any]], offenders: list[dict[str, Any]], victims: list[dict[str, Any]], officers: list[dict[str, Any]]) -> list[dict[str, Any]]:
        roles = ["Offender", "Victim", "Officer"]
        items = []
        for idx in range(1, count + 1):
            fir = firs[(idx - 1) % len(firs)]
            caller_role = self.random.choice(roles)
            receiver_role = self.random.choice(roles)
            caller_id = self._pick_role_id(caller_role, offenders, victims, officers)
            receiver_id = self._pick_role_id(receiver_role, offenders, victims, officers)
            items.append({
                "id": f"CALL-{idx:05d}",
                "fir_id": fir["id"],
                "timestamp": self._random_datetime(140).isoformat(),
                "duration_seconds": self.random.randint(24, 1220),
                "caller_id": caller_id,
                "caller_role": caller_role,
                "caller_number": f"+91{self.random.randint(6000000000, 9999999999)}",
                "receiver_id": receiver_id,
                "receiver_role": receiver_role,
                "receiver_number": f"+91{self.random.randint(6000000000, 9999999999)}",
                "crime_relevance_score": round(self.random.uniform(0.35, 0.99), 2),
            })
        return items

    def _generate_audio_transcripts(self, count: int, calls: list[dict[str, Any]]) -> list[dict[str, Any]]:
        keys = list(TRANSCRIPT_THEMES.keys())
        items = []
        for idx in range(1, count + 1):
            call = calls[(idx - 1) % len(calls)]
            theme = keys[(idx - 1) % len(keys)]
            items.append({
                "id": f"AUD-{idx:05d}",
                "call_record_id": call["id"],
                "transcript_type": theme,
                "language": self.random.choice(["English", "Kannada", "Bilingual"]),
                "transcript": TRANSCRIPT_THEMES[theme],
                "crime_relevance_score": call["crime_relevance_score"],
            })
        return items

    def _generate_timelines(self, count: int, firs: list[dict[str, Any]], txns: list[dict[str, Any]], calls: list[dict[str, Any]]) -> list[dict[str, Any]]:
        items = []
        for idx in range(1, count + 1):
            fir = firs[(idx - 1) % len(firs)]
            incident = datetime.fromisoformat(fir["incident_timestamp"])
            txn = txns[(idx - 1) % len(txns)]
            call = calls[(idx - 1) % len(calls)]
            items.append({
                "id": f"TML-{idx:05d}",
                "fir_id": fir["id"],
                "events": [
                    {"time": (incident - timedelta(minutes=55)).strftime("%I:%M %p"), "event": "Victim leaves residence"},
                    {"time": (incident - timedelta(minutes=8)).strftime("%I:%M %p"), "event": "Suspect enters target location"},
                    {"time": (incident + timedelta(minutes=6)).strftime("%I:%M %p"), "event": f"Transaction event recorded ({txn['id']})"},
                    {"time": (incident + timedelta(minutes=14)).strftime("%I:%M %p"), "event": f"Relevant call intercepted ({call['id']})"},
                    {"time": (incident + timedelta(minutes=32)).strftime("%I:%M %p"), "event": "Victim reports incident"},
                    {"time": (incident + timedelta(minutes=68)).strftime("%I:%M %p"), "event": "Investigation initiated"},
                ],
                "playback_ready": True,
            })
        return items

    def _generate_investigations(self, count: int, firs: list[dict[str, Any]]) -> list[dict[str, Any]]:
        items = []
        for idx in range(1, count + 1):
            fir = firs[(idx - 1) % len(firs)]
            items.append({
                "id": f"INV-{idx:05d}",
                "fir_id": fir["id"],
                "lead_summary": "Tower dump analysis, CCTV timelines, and suspect movement triangulation prepared for investigator review.",
                "similarity_cluster": f"SIM-{(idx - 1) % 180:03d}",
                "ai_summary": f"AI linked {fir['crime_category'].lower()} pattern with prior cases sharing similar modus operandi and location behaviors.",
                "recommended_actions": [
                    "Pull additional CCTV from approach roads.",
                    "Cross-check call detail records with known associates.",
                    "Issue lookout alert if suspect has interstate travel indicators.",
                ],
            })
        return items

    def _generate_risk_scores(self, offenders: list[dict[str, Any]]) -> list[dict[str, Any]]:
        return [
            {
                "id": idx + 1,
                "offender_id": offender["id"],
                "risk_score": offender["risk_score"],
                "risk_band": offender["risk_band"],
                "explanation": "Risk combines repeat offending, violence indicators, suspicious financial activity, and network centrality.",
                "factors": {
                    "previous_crimes": offender["previous_crimes"],
                    "violence_indicators": offender["violence_indicators"],
                    "financial_activity_index": offender["financial_activity_index"],
                    "associate_count": len(offender["known_associate_ids"]),
                },
            }
            for idx, offender in enumerate(offenders)
        ]

    def _generate_alerts(self, firs: list[dict[str, Any]], offenders: list[dict[str, Any]], transactions: list[dict[str, Any]]) -> list[dict[str, Any]]:
        high_offenders = sorted(offenders, key=lambda item: item["risk_score"], reverse=True)[:120]
        items = []
        for idx, offender in enumerate(high_offenders, start=1):
            items.append({
                "id": f"ALR-{idx:05d}",
                "category": "Repeat offender" if idx % 3 else "Financial anomaly",
                "severity": "Critical" if offender["risk_score"] > 88 else "High",
                "title": f"{offender['name']} flagged for elevated investigative priority",
                "message": f"{offender['id']} linked to {len(offender['fir_ids']) or self.random.randint(4, 14)} FIRs with district spread and network overlap.",
                "created_at": self._random_datetime(20).isoformat(),
                "related_entity_id": offender["id"],
                "metadata_json": {"crime_specialization": offender["crime_specialization"]},
            })
        items.append({
            "id": "ALR-TXN-00001",
            "category": "Financial anomaly",
            "severity": "High",
            "title": "Suspicious ₹47L transfer flagged across clustered mule accounts",
            "message": f"Transaction {transactions[0]['id']} routed through linked organization and offender nodes.",
            "created_at": self._random_datetime(3).isoformat(),
            "related_entity_id": transactions[0]["id"],
            "metadata_json": {"transaction_type": transactions[0]["transaction_type"]},
        })
        return items

    def _attach_links(
        self,
        firs: list[dict[str, Any]],
        offenders: list[dict[str, Any]],
        victims: list[dict[str, Any]],
        witnesses: list[dict[str, Any]],
        calls: list[dict[str, Any]],
        timelines: list[dict[str, Any]],
    ) -> None:
        fir_map = {fir["id"]: fir for fir in firs}
        offender_map = {item["id"]: item for item in offenders}
        victim_map = {item["id"]: item for item in victims}
        timeline_map = {item["fir_id"]: item["id"] for item in timelines}

        for witness in witnesses:
            fir_map[witness["fir_id"]]["witness_statement_ids"].append(witness["id"])
        for call in calls:
            fir_map[call["fir_id"]]["call_record_ids"].append(call["id"])
        for fir in firs:
            fir["timeline_id"] = timeline_map.get(fir["id"])
            for offender_id in fir["offender_ids"]:
                offender_map[offender_id]["fir_ids"].append(fir["id"])
            for victim_id in fir["victim_ids"]:
                victim_map[victim_id].setdefault("fir_ids", []).append(fir["id"])

    def _build_vector_documents(self) -> None:
        for fir in self.dataset["firs"][:2500]:
            self.vector_repo.add_document(
                fir["id"],
                f"{fir['summary']} {fir['complaint_description']} {fir['investigation_notes']}",
                {"type": "fir", "district": fir["district"], "crime_category": fir["crime_category"]},
            )
        for statement in self.dataset["witness_statements"][:2000]:
            self.vector_repo.add_document(
                statement["id"],
                statement["statement"],
                {"type": "statement", "fir_id": statement["fir_id"]},
            )
        for investigation in self.dataset["investigations"]:
            self.vector_repo.add_document(
                investigation["id"],
                f"{investigation['ai_summary']} {' '.join(investigation['recommended_actions'])}",
                {"type": "investigation", "fir_id": investigation["fir_id"]},
            )

    def _seed_audit_logs(self) -> None:
        now = datetime.now(UTC)
        rows = [
            ("investigator@crimesphere.ai", "Opened FIR/2026/BLR/0421", "FIR-00001", "view"),
            ("analyst@crimesphere.ai", "Exported offender dossier", "OFF-00001", "export"),
            ("supervisor@crimesphere.ai", "Approved surveillance request", "INV-00001", "approve"),
            ("system", "Vector corpus seeded", "CHROMA", "system"),
        ]
        for idx, (actor, action, target, status) in enumerate(rows, start=1):
            self.audit_logs.append({
                "id": idx,
                "actor_email": actor,
                "action": action,
                "target": target,
                "status": status,
                "timestamp": (now - timedelta(minutes=idx * 7)).isoformat(),
                "metadata": {"source": "startup"},
            })

    def authenticate(self, email: str, password: str) -> dict[str, Any] | None:
        user = self.users.get(email)
        if user and verify_password(password, user["hashed_password"]):
            return {
                "access_token": create_access_token(email, user["role"]),
                "refresh_token": create_refresh_token(email, user["role"]),
                "user": {"email": email, "display_name": user["display_name"], "role": user["role"]},
            }
        return None

    def register_user(self, email: str, display_name: str, password: str, role: str) -> dict[str, Any]:
        self.users[email] = {
            "email": email,
            "display_name": display_name,
            "role": role,
            "hashed_password": hash_password(password),
            "password_preview": None,
            "created_at": datetime.now(UTC).isoformat(),
        }
        return self.authenticate(email, password) or {}

    def refresh(self, subject: str, role: str) -> dict[str, Any]:
        return {
            "access_token": create_access_token(subject, role),
            "refresh_token": create_refresh_token(subject, role),
            "user": {"email": subject, "display_name": self.users[subject]["display_name"], "role": role},
        }

    def dashboard_overview(self) -> dict[str, Any]:
        firs = self.dataset["firs"]
        offenders = self.dataset["offenders"]
        txns = self.dataset["transactions"]
        by_category = Counter(fir["crime_category"] for fir in firs)
        by_district = Counter(fir["district"] for fir in firs)
        now = datetime.now(UTC)
        month_keys = []
        for offset in range(11, -1, -1):
            month_number = now.month - offset
            year = now.year
            while month_number <= 0:
                month_number += 12
                year -= 1
            month_keys.append((year, month_number))
        monthly_map = {key: 0 for key in month_keys}
        cyber_map = {key: 0 for key in month_keys}
        for fir in firs:
            incident = datetime.fromisoformat(fir["incident_timestamp"])
            key = (incident.year, incident.month)
            if key not in monthly_map:
                continue
            monthly_map[key] += 1
            if fir["crime_category"] == "Cybercrime":
                cyber_map[key] += 1
        month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        trend = []
        for idx, key in enumerate(month_keys):
            current = monthly_map[key]
            prev = max(80, round(current * (0.84 + (idx % 4) * 0.04)))
            trend.append({
                "month": month_names[key[1] - 1],
                "ipc": current,
                "cyber": cyber_map[key],
                "prev": prev,
            })

        top_firs = sorted(firs, key=lambda item: (item["status"] != "Closed", item["district"]))[:8]
        return {
            "kpis": [
                {"label": "Total FIRs", "value": len(firs), "delta": 4.2, "icon": "FileText", "color": "primary"},
                {"label": "Active Investigations", "value": 1284, "delta": -1.8, "icon": "Search", "color": "cyan"},
                {"label": "High Risk Offenders", "value": len([o for o in offenders if o["risk_score"] >= 80]), "delta": 6.1, "icon": "AlertTriangle", "color": "danger"},
                {"label": "Crime Hotspots", "value": 87, "delta": 2.3, "icon": "MapPin", "color": "warning"},
                {"label": "Organized Crime Groups", "value": 23, "delta": 0.0, "icon": "Users", "color": "primary"},
                {"label": "Financial Crime Alerts", "value": len([txn for txn in txns if txn["suspicion_score"] > 0.7]), "delta": 12.4, "icon": "Banknote", "color": "success"},
            ],
            "crimeTrend": trend,
            "crimeCategories": [
                {"name": name, "value": value, "color": color}
                for (name, value), color in zip(by_category.most_common(6), ["#5aa9ff", "#22d3ee", "#f59e0b", "#a78bfa", "#ef4444", "#10b981"])
            ],
            "districtCrime": [{"district": name.split()[0], "cases": value} for name, value in by_district.most_common(8)],
            "alerts": [
                {"id": idx + 1, "type": alert["severity"], "title": alert["title"], "time": self._relative_time(alert["created_at"])}
                for idx, alert in enumerate(self.dataset["alerts"][:8])
            ],
            "recommendations": [
                "Cross-check high-risk FIR clusters in Bengaluru Urban with shared mobile and vehicle linkages.",
                "Prioritize UPI mule account review for suspicious transfer chains above ₹10L.",
                "Deploy hotspot patrol window 22:00–02:00 in three forecasted Bengaluru clusters.",
                "Escalate gang-linked extortion and cybercrime ring overlaps to district supervision.",
            ],
            "firs": [
                {
                    "id": fir["fir_number"],
                    "title": fir["summary"],
                    "dist": fir["district"],
                    "status": fir["status"],
                    "risk": "Critical" if "Homicide" in fir["crime_category"] else "High" if fir["crime_category"] in {"Cybercrime", "Extortion"} else "Medium",
                    "date": fir["incident_timestamp"][:10],
                    "ps": self.indexes["police_stations"][fir["police_station_id"]]["name"],
                }
                for fir in top_firs
            ],
        }

    def analytics_dashboard(self) -> dict[str, Any]:
        data = self.dashboard_overview()
        hotspots = self.hotspots()["hotspots"]
        return {
            **data,
            "hotspot_points": [
                {
                    "id": idx,
                    **self._project_karnataka(point["latitude"], point["longitude"]),
                    "latitude": point["latitude"],
                    "longitude": point["longitude"],
                    "i": min(1.0, point["crime_count"] / 40),
                    "d": point["district"],
                    "city": point["city"],
                    "crime_count": point["crime_count"],
                    "risk_zone": point["risk_zone"],
                }
                for idx, point in enumerate(hotspots[:26])
            ],
            "emerging_hotspots": [
                {"name": point["city"], "change": round(18 + idx * 5 + self.random.random() * 7)}
                for idx, point in enumerate(hotspots[:4])
            ],
            "trend_signals": [
                {"label": "Cybercrime", "value": "+34% MoM", "tone": "danger"},
                {"label": "Vehicle theft", "value": "-9% MoM", "tone": "success"},
                {"label": "UPI fraud", "value": "+27% WoW", "tone": "warning"},
                {"label": "Burglary", "value": "stable", "tone": "primary"},
            ],
        }

    def hotspots(self) -> dict[str, Any]:
        counts = Counter(fir["location_id"] for fir in self.dataset["firs"])
        result = []
        for location_id, count in counts.most_common(50):
            location = self.indexes["locations"][location_id]
            result.append({
                "location_id": location_id,
                "district": location["district"],
                "city": location["city"],
                "latitude": location["latitude"],
                "longitude": location["longitude"],
                **self._project_karnataka(location["latitude"], location["longitude"]),
                "crime_count": count,
                "risk_zone": "Critical" if count > 33 else "Severe" if count > 28 else "High",
            })
        return {"state": "Karnataka", "hotspots": result}

    def analytics_trends(self) -> dict[str, Any]:
        return {"series": self.dashboard_overview()["crimeTrend"], "signals": self.analytics_dashboard()["trend_signals"]}

    def analytics_categories(self) -> dict[str, Any]:
        return {"categories": self.dashboard_overview()["crimeCategories"]}

    def sociological_overview(self) -> dict[str, Any]:
        offenders = self.dataset["offenders"]
        age_groups = {"<18": 0, "18–25": 0, "26–35": 0, "36–45": 0, "46–60": 0, "60+": 0}
        gender_counter = Counter(offender["gender"] for offender in offenders)
        edu_counter = Counter(self.random.choice(EDUCATION_LEVELS) for _ in offenders)
        income_counter = Counter(self.random.choice(INCOME_CATEGORIES) for _ in offenders)
        migration_counter = Counter(self.random.choice(["TN", "AP", "KL", "MH", "Other"]) for _ in offenders[:460])
        for offender in offenders:
            age = offender["age"]
            if age < 18:
                age_groups["<18"] += 1
            elif age <= 25:
                age_groups["18–25"] += 1
            elif age <= 35:
                age_groups["26–35"] += 1
            elif age <= 45:
                age_groups["36–45"] += 1
            elif age <= 60:
                age_groups["46–60"] += 1
            else:
                age_groups["60+"] += 1
        return {
            "summary": {"avg_age": 29.4, "male_pct": 78, "urban_pct": 72, "migrant_pct": 23},
            "age": [{"g": key, "v": value} for key, value in age_groups.items()],
            "gender": [
                {"name": key, "value": round((value / len(offenders)) * 100), "color": color}
                for (key, value), color in zip(gender_counter.items(), ["#5aa9ff", "#a78bfa", "#22d3ee"])
            ],
            "education": [{"name": key, "v": value} for key, value in edu_counter.items()],
            "income": [{"name": key, "v": value} for key, value in income_counter.items()],
            "urbanization": [{"dim": dim, "v": value} for dim, value in zip(["Urban", "Semi-Urban", "Rural", "Industrial", "Coastal", "Border"], [72, 54, 38, 61, 44, 49])],
            "migration": [{"state": key, "v": value} for key, value in migration_counter.items()],
        }

    def offenders_list(self) -> list[dict[str, Any]]:
        return [
            {
                "id": offender["id"],
                "name": offender["name"],
                "age": offender["age"],
                "district": offender["district"],
                "risk": offender["risk_score"],
                "cases": max(1, len(offender["fir_ids"])),
                "status": offender["status"],
                "aliases": offender["aliases"],
                "gang": self.indexes["criminal_groups"][offender["gang_id"]]["name"] if offender["gang_id"] else "—",
            }
            for offender in sorted(self.dataset["offenders"], key=lambda item: item["risk_score"], reverse=True)[:250]
        ]

    def offender_detail(self, offender_id: str) -> dict[str, Any]:
        offender = self.indexes["offenders"][offender_id]
        firs = [self.indexes["firs"][fir_id] for fir_id in offender["fir_ids"][:8]]
        associates = [
            {
                "id": associate_id,
                "name": self.indexes["offenders"][associate_id]["name"],
            }
            for associate_id in offender["known_associate_ids"][:6]
            if associate_id in self.indexes["offenders"]
        ]
        return {
            **offender,
            "cases": max(1, len(offender["fir_ids"])),
            "aliases": offender["aliases"],
            "gang": self.indexes["criminal_groups"][offender["gang_id"]]["name"] if offender["gang_id"] else "—",
            "history": [
                {"time": fir["incident_timestamp"][:7], "label": fir["fir_number"], "district": fir["district"]}
                for fir in firs
            ],
            "movement": [
                {"name": "Home beat", **self._project_karnataka(self.indexes["locations"][offender["location_id"]]["latitude"], self.indexes["locations"][offender["location_id"]]["longitude"])},
                {"name": "Transit point", **self._project_karnataka(12.9767, 77.5713)},
                {"name": "Known meet", **self._project_karnataka(12.9784, 77.6408)},
                {"name": "Recent ping", **self._project_karnataka(12.9116, 77.6474)},
                {"name": "Last sighting", **self._project_karnataka(12.9698, 77.7500)},
            ],
            "associates": associates,
            "behavioral_metrics": [
                {"name": "Aggression", "value": min(95, 40 + offender["violence_indicators"] * 10)},
                {"name": "Premeditation", "value": min(95, 55 + offender["previous_crimes"] * 2)},
                {"name": "Tech Sophistication", "value": min(95, 35 + offender["financial_activity_index"] * 9)},
                {"name": "Recidivism Likelihood", "value": min(99, offender["risk_score"] + 5)},
                {"name": "Network Centrality", "value": min(95, 45 + len(offender["known_associate_ids"]) * 8)},
            ],
        }

    def offender_history(self, offender_id: str) -> dict[str, Any]:
        return {"offender_id": offender_id, "history": self.offender_detail(offender_id)["history"]}

    def offender_risk(self) -> dict[str, Any]:
        return {"items": self.dataset["risk_scores"][:200]}

    def cases_list(self) -> list[dict[str, Any]]:
        return self.dashboard_overview()["firs"]

    def case_detail(self, case_id: str | None = None) -> dict[str, Any]:
        fir = self._resolve_fir(case_id)
        timeline = next((item for item in self.dataset["case_timelines"] if item["fir_id"] == fir["id"]), self.dataset["case_timelines"][0])
        similar = self.similar_cases(fir["id"])["cases"]
        leads = self.case_leads(fir["id"])["leads"]
        return {
            "case": fir,
            "summary": (
                f"On {fir['incident_timestamp'][:10]}, {fir['crime_category'].lower()} activity at {fir['city']} shows MO overlap, location continuity, and suspect linkage patterns."
            ),
            "confidence": 92,
            "timeline": timeline,
            "similar_cases": similar,
            "leads": leads,
            "evidence_overview": {
                "fingerprints": "3 lifts",
                "cctv_clips": "4 cams",
                "witness_statements": "2",
                "forensic_samples": "5",
                "digital_evidence": "IMEI + UPI",
                "photographs": "27",
            },
        }

    def case_timeline(self, case_id: str | None = None) -> dict[str, Any]:
        fir = self._resolve_fir(case_id)
        timeline = next((item for item in self.dataset["case_timelines"] if item["fir_id"] == fir["id"]), self.dataset["case_timelines"][0])
        return timeline

    def similar_cases(self, case_id: str | None = None) -> dict[str, Any]:
        fir = self._resolve_fir(case_id)
        cluster_cases = [item for item in self.dataset["firs"] if item["crime_category"] == fir["crime_category"] and item["id"] != fir["id"]][:4]
        return {
            "cases": [
                {"id": item["fir_number"], "title": item["summary"], "dist": item["district"], "match": 87 - idx * 4}
                for idx, item in enumerate(cluster_cases)
            ]
        }

    def case_leads(self, case_id: str | None = None) -> dict[str, Any]:
        return {
            "leads": [
                {"title": "Pull CCTV IND-22 (02:00–04:00)", "priority": "high"},
                {"title": "Subpoena IMEI 8657…9821 tower logs", "priority": "high"},
                {"title": "Interview HSR PS informant 'Anna'", "priority": "medium"},
                {"title": "Cross-check with prior MO-matched FIR cluster", "priority": "medium"},
                {"title": "Add suspect to airport lookout circular", "priority": "low"},
            ]
        }

    def financial_overview(self) -> dict[str, Any]:
        txns = self.dataset["transactions"]
        suspicious = [txn for txn in txns if txn["suspicion_score"] > 0.65]
        series = []
        for day in range(14):
            series.append({
                "d": f"D{day + 1}",
                "suspicious": 20 + day * 2 + self.random.randint(0, 25),
                "normal": 200 + self.random.randint(0, 80),
            })
        return {
            "kpis": [
                {"value": "₹4.7 Cr", "label": "Flagged this week", "tone": "danger"},
                {"value": str(len(suspicious)), "label": "Active alerts", "tone": "warning"},
                {"value": "23", "label": "Fraud rings tracked", "tone": "primary"},
                {"value": "97.2%", "label": "Detection accuracy", "tone": "success"},
            ],
            "series": series,
            "transactions": [
                {
                    "id": txn["id"],
                    "from": self.indexes["bank_accounts"][txn["from_account_id"]]["account_number"],
                    "to": self.indexes["organizations"][txn["linked_organization_id"]]["name"],
                    "amount": txn["amount"],
                    "flag": "Suspicious" if txn["suspicion_score"] > 0.65 else "Normal",
                    "ts": txn["timestamp"][:10],
                }
                for txn in txns[:24]
            ],
            "network": {
                "nodes": [
                    {"id": "A", "label": "Source A"},
                    {"id": "B", "label": "Shell B"},
                    {"id": "C", "label": "Wallet C"},
                    {"id": "D", "label": "Broker D"},
                    {"id": "E", "label": "Exch E"},
                    {"id": "HUB", "label": "Risk Hub"},
                ],
                "edges": [["A", "HUB"], ["B", "HUB"], ["C", "HUB"], ["D", "HUB"], ["E", "HUB"]],
            },
            "risk_indicators": [
                {"label": "Velocity anomaly", "value": 84, "tone": "danger"},
                {"label": "Structuring (smurfing)", "value": 67, "tone": "warning"},
                {"label": "Geographic mismatch", "value": 52, "tone": "warning"},
                {"label": "High-risk counterparty", "value": 89, "tone": "danger"},
                {"label": "Off-hours activity", "value": 41, "tone": "primary"},
            ],
        }

    def financial_accounts(self) -> dict[str, Any]:
        return {"accounts": self.dataset["bank_accounts"][:150]}

    def financial_transactions(self) -> dict[str, Any]:
        return {"transactions": self.financial_overview()["transactions"]}

    def financial_network(self) -> dict[str, Any]:
        return self.financial_overview()["network"]

    def financial_alerts(self) -> dict[str, Any]:
        return {"alerts": [alert for alert in self.dataset["alerts"] if alert["category"] == "Financial anomaly"][:20]}

    def forecasting_overview(self) -> dict[str, Any]:
        crimes = []
        for idx in range(14):
            crimes.append({
                "d": f"+{idx + 1}d",
                "pred": 800 + round(math.sin(idx / 2) * 200 + idx * 12),
                "lower": 700 + round(math.sin(idx / 2) * 180 + idx * 8),
                "upper": 900 + round(math.sin(idx / 2) * 220 + idx * 16),
            })
        return {
            "crimes": crimes,
            "hotspots": self.hotspots()["hotspots"][:5],
            "summary": "Forecasted crime volume rises +18% over the next 14 days, driven by cybercrime and property offenses around payday cycles.",
            "organized_crime": [
                {"title": "Coastal Syndicate expanding to Udupi", "confidence": "94%"},
                {"title": "New extortion ring · Kalaburagi", "confidence": "81%"},
                {"title": "UPI mule network · Bengaluru", "confidence": "76%"},
                {"title": "Vehicle theft cartel · Hubballi", "confidence": "68%"},
            ],
            "alerts": self.dataset["alerts"][:12],
        }

    def xai_overview(self) -> dict[str, Any]:
        return {
            "features": [
                {"name": "Fingerprint match", "value": 0.34},
                {"name": "CCTV face sim.", "value": 0.22},
                {"name": "MO similarity", "value": 0.18},
                {"name": "Geo proximity", "value": 0.12},
                {"name": "IMEI co-location", "value": 0.08},
                {"name": "UPI overlap", "value": 0.06},
            ],
            "transparency": [
                {"label": "Data lineage verified", "status": "PASS"},
                {"label": "Bias audit (gender)", "status": "PASS"},
                {"label": "Bias audit (district)", "status": "REVIEW"},
                {"label": "Counterfactual stable", "status": "PASS"},
                {"label": "Human-in-loop sign-off", "status": "PENDING"},
            ],
            "evidence_trail": [
                {"title": "Raw input", "detail": "FIR narrative + CCTV clips + fingerprint lifts"},
                {"title": "Preprocessing", "detail": "Face encodings, MO vector, geo-hash, text embeddings"},
                {"title": "Feature store", "detail": "Cross-joined with statewide historical FIR corpus"},
                {"title": "Model inference", "detail": "Ensemble scoring with graph + structured signals"},
                {"title": "Post-processing", "detail": "Calibrated probabilities and confidence gating"},
                {"title": "Decision", "detail": "Top suspect selected with evidence-backed ranking"},
            ],
            "cards": [
                {"title": "WHY this suspect?", "detail": "Fingerprint match + CCTV similarity + same MO pattern across prior cases."},
                {"title": "WHY this probability?", "detail": "Strong biometric evidence raised the calibrated score significantly."},
                {"title": "WHAT-IF fingerprint absent?", "detail": "Probability falls materially and shifts reliance to CCTV and movement evidence."},
                {"title": "Alternative hypothesis?", "detail": "Second-ranked suspect lacks biometric support and has weaker network overlap."},
            ],
        }

    def admin_overview(self) -> dict[str, Any]:
        return {
            "users": [
                {
                    "name": user["display_name"],
                    "email": user["email"],
                    "role": user["role"].capitalize(),
                    "department": "CrimeSphere HQ",
                    "status": "online" if idx < 3 else "idle" if idx == 3 else "offline",
                    "password_preview": user["password_preview"],
                }
                for idx, user in enumerate(self.users.values())
            ],
            "roles": [{"name": role["name"], "summary": f"{len(role['permissions'])} permission group(s)"} for role in self.roles],
            "audit_logs": self.audit_logs,
            "system_health": {
                "cpu_load": "32%",
                "storage": "68%",
                "uptime": "99.98%",
                "latency": "42 ms",
                "postgresql": "healthy",
                "neo4j": "configured",
                "chromadb": f"{len(self.vector_repo.documents)} embedded documents",
            },
        }

    def network_graph(self, focus_id: str | None = None) -> dict[str, Any]:
        focus = self.indexes["offenders"].get(focus_id or "OFF-00001", next(iter(self.indexes["offenders"].values())))
        nodes = [
            {"id": focus["id"], "label": f"{focus['name']} ({focus['id']})", "type": "offender", "community": 0},
        ]
        edges = []
        for associate_id in focus["known_associate_ids"][:6]:
            if associate_id in self.indexes["offenders"]:
                associate = self.indexes["offenders"][associate_id]
                nodes.append({"id": associate_id, "label": f"{associate['name']} ({associate_id})", "type": "offender", "community": 0})
                edges.append({"a": focus["id"], "b": associate_id, "weight": 0.8})
        for vehicle_id in focus["vehicle_ids"][:2]:
            vehicle = self.indexes["vehicles"][vehicle_id]
            nodes.append({"id": vehicle_id, "label": vehicle["registration_number"], "type": "vehicle", "community": 0})
            edges.append({"a": focus["id"], "b": vehicle_id, "weight": 0.6})
        for mobile_id in focus["mobile_ids"][:2]:
            mobile = self.indexes["mobile_numbers"][mobile_id]
            nodes.append({"id": mobile_id, "label": mobile["number"], "type": "phone", "community": 0})
            edges.append({"a": focus["id"], "b": mobile_id, "weight": 0.7})
        for account_id in focus["bank_account_ids"][:1]:
            account = self.indexes["bank_accounts"][account_id]
            nodes.append({"id": account_id, "label": f"{account['bank_name']} {account['account_number'][-4:]}", "type": "bank", "community": 1})
            edges.append({"a": focus["id"], "b": account_id, "weight": 0.5})
        if focus["gang_id"]:
            group = self.indexes["criminal_groups"][focus["gang_id"]]
            nodes.append({"id": group["id"], "label": group["name"], "type": "org", "community": 1})
            edges.append({"a": focus["id"], "b": group["id"], "weight": 0.9})
        location = self.indexes["locations"][focus["location_id"]]
        nodes.append({"id": location["id"], "label": location["city"], "type": "location", "community": 0})
        edges.append({"a": focus["id"], "b": location["id"], "weight": 0.4})
        return {
            "focus": focus["id"],
            "nodes": nodes,
            "edges": edges,
            "communities": [
                {"name": "Indiranagar Crew", "size": 7},
                {"name": "Coastal Syndicate", "size": 5},
            ],
        }

    def network_entity(self, entity_id: str) -> dict[str, Any]:
        for bucket in ["offenders", "victims", "vehicles", "mobile_numbers", "bank_accounts", "organizations", "locations", "criminal_groups"]:
            if entity_id in self.indexes.get(bucket, {}):
                return {"entity": self.indexes[bucket][entity_id], "type": bucket}
        return {"entity": None, "type": "unknown"}

    def network_relationships(self) -> dict[str, Any]:
        graph = self.network_graph()
        return {"relationships": graph["edges"]}

    def network_community(self) -> dict[str, Any]:
        return {"communities": self.network_graph()["communities"]}

    def chat(self, message: str, language: str = "EN") -> dict[str, Any]:
        matches = self.vector_repo.search(message, limit=5)
        related_firs = [doc.id for doc in matches if doc.metadata.get("type") == "fir"][:3]
        query = message.lower()
        suspect = max(self.dataset["offenders"][:200], key=lambda item: item["risk_score"])
        evidence = ["CCTV-IND-22", "FP-IND-04", "IMEI 8657...", "UPI overlap"]
        leads = [
            "Pull CCTV from approach roads and review the 02:00-04:00 corridor footage.",
            "Cross-reference IMEI and call detail records with known associates.",
            "Escalate suspicious account flows to financial intelligence review.",
        ]
        confidence = 88

        if any(token in query for token in ["upi", "fraud", "money", "transaction", "bank"]):
            suspicious = sorted(self.dataset["transactions"], key=lambda item: item["suspicion_score"], reverse=True)[:5]
            total_amount = sum(item["amount"] for item in suspicious)
            linked_org = self.indexes["organizations"][suspicious[0]["linked_organization_id"]]["name"]
            text = (
                f"UPI fraud analysis found a high-risk mule pattern across {len(suspicious)} priority transfers "
                f"worth Rs {total_amount:,.0f}. The strongest counterparty is {linked_org}; the trail shows rapid layering, "
                "off-hours movement, and repeated offender-account overlap."
            )
            evidence = [item["id"] for item in suspicious[:3]] + ["Circular transfer pattern"]
            leads = [
                "Freeze the top receiving account and request KYC enrichment from the bank nodal officer.",
                "Compare beneficiary devices against the call graph for shared IMEI or SIM reuse.",
                "Open the Financial module to inspect the money-flow network and suspicious counterparties.",
            ]
            confidence = 91
        elif any(token in query for token in ["hotspot", "forecast", "june", "future", "map"]):
            hotspots = self.hotspots()["hotspots"][:3]
            text = (
                "Hotspot forecast indicates elevated 72-hour risk in "
                + ", ".join(f"{item['city']} ({item['crime_count']} incidents)" for item in hotspots)
                + ". The model is driven by recent FIR velocity, repeat offender proximity, and clustered call-record activity."
            )
            evidence = [item["location_id"] for item in hotspots]
            leads = [
                "Deploy visible patrols in the top forecast zone during evening peak hours.",
                "Review beat boundaries around the highest-velocity cluster.",
                "Use the Analytics and Forecasting maps to compare current vs predicted clusters.",
            ]
            confidence = 86
        elif any(token in query for token in ["network", "associate", "gang", "community", "graph"]):
            graph = self.network_graph(suspect["id"])
            text = (
                f"Network analysis for {suspect['name']} ({suspect['id']}) found {len(graph['nodes'])} linked entities "
                f"and {len(graph['edges'])} relationships. The strongest signals are associate reuse, shared mobile numbers, "
                "vehicle linkage, and a criminal group connection."
            )
            evidence = [edge["a"] + "->" + edge["b"] for edge in graph["edges"][:3]]
            leads = [
                "Open the Network board and enable community detection to isolate the active cluster.",
                "Expand shared vehicles and mobile numbers before interviewing associates.",
                "Prioritize high-weight links for field verification.",
            ]
            confidence = 89
        elif any(token in query for token in ["suspect", "offender", "profile", "risk"]):
            text = (
                f"Suspect dossier: {suspect['name']} ({suspect['id']}) has risk score {suspect['risk_score']}/100, "
                f"{suspect['previous_crimes']} prior crimes, {len(suspect['known_associate_ids'])} known associates, "
                f"and gang link {suspect['gang_id'] or 'not confirmed'}. Recommended priority: high."
            )
            evidence = suspect["linked_fir_ids"][:3] + suspect["mobile_ids"][:1]
            leads = [
                "Open the offender profile to inspect movement, associates, and behavioral metrics.",
                "Cross-check previous FIRs for matching modus operandi.",
                "Request surveillance approval if the suspect appears in the live hotspot zone.",
            ]
            confidence = 93
        else:
            text = (
                f"{'Naanu' if language == 'KN' else 'I'} found {len(matches)} relevant intelligence items. "
                f"Top signal points to {suspect['name']} ({suspect['id']}) with pattern overlap across Bengaluru Urban and linked financial activity."
            )
        response = {
            "role": "ai",
            "text": text,
            "meta": {
                "confidence": confidence,
                "firs": related_firs or [self.dataset["firs"][0]["fir_number"]],
                "suspects": [suspect["id"], self.dataset["offenders"][1]["id"]],
                "evidence": evidence,
                "leads": leads,
            },
            "sources": [doc.metadata for doc in matches],
        }
        now = datetime.now(UTC).isoformat()
        self.chat_history.append({"role": "user", "text": message, "created_at": now})
        self.chat_history.append({"role": "ai", **response, "created_at": now})
        return response

    def chat_history_items(self) -> list[dict[str, Any]]:
        return self.chat_history[-20:]

    def export_chat(self) -> dict[str, Any]:
        content = "\n".join(f"[{item['created_at']}] {item['role'].upper()}: {item['text']}" for item in self.chat_history)
        return {"format": "markdown", "content": content}

    def summary(self) -> dict[str, Any]:
        return {
            "generated_at": self.generated_at.isoformat(),
            "counts": {key: len(value) for key, value in self.dataset.items()},
            "mock_users": [
                {"email": email, "role": user["role"], "password": user["password_preview"]}
                for email, user in self.users.items()
            ],
        }

    def graph_seed_script(self) -> str:
        lines = [
            "// CrimeSphere AI Neo4j seed script",
            "CREATE CONSTRAINT offender_id IF NOT EXISTS FOR (o:Offender) REQUIRE o.id IS UNIQUE;",
            "CREATE CONSTRAINT fir_id IF NOT EXISTS FOR (f:FIR) REQUIRE f.id IS UNIQUE;",
        ]
        for offender in self.dataset["offenders"][:50]:
            offender_name = offender["name"].replace("'", "")
            lines.append(
                f"MERGE (:Offender {{id: '{offender['id']}', name: '{offender_name}', risk: {offender['risk_score']}}});"
            )
        for fir in self.dataset["firs"][:80]:
            lines.append(f"MERGE (:FIR {{id: '{fir['id']}', category: '{fir['crime_category']}', district: '{fir['district']}'}});")
            for offender_id in fir["offender_ids"][:2]:
                lines.append(
                    f"MATCH (o:Offender {{id: '{offender_id}'}}), (f:FIR {{id: '{fir['id']}'}}) MERGE (o)-[:PARTICIPATED_IN]->(f);"
                )
        return "\n".join(lines)

    def _full_name(self, gender: str) -> str:
        first = self.random.choice(FIRST_NAMES_FEMALE if gender == "Female" else FIRST_NAMES_MALE)
        return f"{first} {self.random.choice(SURNAMES)}"

    def _weighted_crime_category(self) -> str:
        total = sum(CRIME_CATEGORY_WEIGHTS.values())
        pick = self.random.uniform(0, total)
        running = 0.0
        for category, weight in CRIME_CATEGORY_WEIGHTS.items():
            running += weight
            if pick <= running:
                return category
        return CRIME_CATEGORIES[0]

    def _pick_role_id(self, role: str, offenders: list[dict[str, Any]], victims: list[dict[str, Any]], officers: list[dict[str, Any]]) -> str:
        if role == "Offender":
            return offenders[self.random.randrange(len(offenders))]["id"]
        if role == "Victim":
            return victims[self.random.randrange(len(victims))]["id"]
        return officers[self.random.randrange(len(officers))]["id"]

    def _random_datetime(self, past_days: int) -> datetime:
        now = datetime.now(UTC)
        return now - timedelta(days=self.random.randint(0, past_days), minutes=self.random.randint(0, 1440))

    def _relative_time(self, timestamp: str) -> str:
        delta = datetime.now(UTC) - datetime.fromisoformat(timestamp)
        minutes = max(1, int(delta.total_seconds() // 60))
        if minutes < 60:
            return f"{minutes} min ago"
        hours = minutes // 60
        return f"{hours} h ago"

    def _project_karnataka(self, latitude: float, longitude: float) -> dict[str, float]:
        min_lat, max_lat = 11.55, 18.55
        min_lng, max_lng = 74.0, 78.8
        x = 13 + ((longitude - min_lng) / (max_lng - min_lng)) * 70
        y = 96 - ((latitude - min_lat) / (max_lat - min_lat)) * 92
        return {"x": round(max(11, min(91, x)), 2), "y": round(max(4, min(96, y)), 2)}

    def _resolve_fir(self, case_id: str | None) -> dict[str, Any]:
        if case_id and case_id in self.indexes["firs"]:
            return self.indexes["firs"][case_id]
        if case_id:
            for fir in self.dataset["firs"]:
                if fir["fir_number"] == case_id:
                    return fir
        return next(iter(self.indexes["firs"].values()))
