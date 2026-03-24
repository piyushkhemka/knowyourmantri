#!/usr/bin/env python3
"""
Import pincode → constituency mapping from Political-Map CSV into Supabase.
Source: https://github.com/Apoorv-Khatri/Political-Map

Usage:
    SUPABASE_URL=... SUPABASE_SERVICE_KEY=... python3 import_pincodes.py [path/to/csv]

CSV expected columns:
    Pincode, District, State, Constituency_Name, Assembly_Constituency
"""
import csv
import os
import sys


SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_KEY"]


def import_pincodes(csv_path: str) -> None:
    try:
        from supabase import create_client  # type: ignore[import]
    except ImportError:
        print("ERROR: supabase-py not installed. Run: pip install supabase", file=sys.stderr)
        sys.exit(1)

    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

    rows: list[dict[str, str]] = []
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            pincode = row.get("Pincode", "").strip().zfill(6)
            if not pincode or not pincode.isdigit() or len(pincode) != 6:
                continue
            rows.append(
                {
                    "pincode": pincode,
                    "district": row.get("District", "").strip(),
                    "state": row.get("State", "").strip(),
                    "lok_sabha_constituency": row.get("Constituency_Name", "").strip(),
                    "vidhan_sabha_constituency": row.get("Assembly_Constituency", "").strip(),
                }
            )

    if not rows:
        print("No valid rows found in CSV.", file=sys.stderr)
        sys.exit(1)

    print(f"Importing {len(rows)} pincode rows…")

    chunk_size = 1000
    for i in range(0, len(rows), chunk_size):
        batch = rows[i : i + chunk_size]
        result = supabase.table("pincode_lookup").upsert(batch).execute()
        imported = min(i + chunk_size, len(rows))
        print(f"  Imported {imported}/{len(rows)} pincodes  (batch result: {len(result.data)} rows)")

    print("Done!")


if __name__ == "__main__":
    csv_path = sys.argv[1] if len(sys.argv) > 1 else "data/pincode_constituency.csv"
    if not os.path.exists(csv_path):
        print(f"ERROR: CSV file not found: {csv_path}", file=sys.stderr)
        sys.exit(1)
    import_pincodes(csv_path)
