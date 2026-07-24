from __future__ import annotations

import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.store import CrimeSphereStore


def main() -> None:
    store = CrimeSphereStore()
    output_dir = ROOT / "generated"
    output_dir.mkdir(parents=True, exist_ok=True)

    (output_dir / "seed-summary.json").write_text(
        json.dumps(store.summary(), indent=2),
        encoding="utf-8",
    )
    (output_dir / "neo4j-seed.cypher").write_text(
        store.graph_seed_script(),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
