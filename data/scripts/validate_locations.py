#!/usr/bin/env python3
"""
Validation script: test known pincodes against the KnowYourMantri lookup API.

Usage:
    python3 validate_locations.py [base_url]

    base_url defaults to http://localhost:3000
"""
import json
import sys
import urllib.request
import urllib.error
from typing import Any

BASE_URL = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://localhost:3000"

# Test matrix: pincode → expected data
TEST_CASES: list[dict[str, Any]] = [
    {
        "pincode": "400001",
        "expected_state": "Maharashtra",
        "expected_district": "Mumbai City",
        "expected_lok_sabha": "Mumbai South",
        "expected_mp": "Arvind Sawant",
        "expected_mla": "Amin Patel",
        "expected_dm": "Rajesh Kumar",
    },
    {
        "pincode": "110001",
        "expected_state": "Delhi",
        "expected_district": "Central Delhi",
        "expected_lok_sabha": "New Delhi",
        "expected_mp": "Bansuri Swaraj",
        "expected_mla": "Sanjeev Jha",
        "expected_dm": "Pulkit Khare",
    },
    {
        "pincode": "560001",
        "expected_state": "Karnataka",
        "expected_district": "Bangalore Urban",
        "expected_lok_sabha": "Bangalore Central",
        "expected_mp": "P.C. Mohan",
        "expected_mla": "Rizwan Arshad",
        "expected_dm": "Dr. Venkatesh M.V.",
    },
    {
        "pincode": "411001",
        "expected_state": "Maharashtra",
        "expected_district": "Pune",
        "expected_lok_sabha": "Pune",
        "expected_mp": "Murlidhar Mohol",
        "expected_mla": "Siddharth Shirole",
        "expected_dm": "Suhas Divase",
    },
    {
        "pincode": "700001",
        "expected_state": "West Bengal",
        "expected_district": "Kolkata",
        "expected_lok_sabha": "Kolkata Uttar",
        "expected_mp": "Sudip Bandyopadhyay",
        "expected_mla": "Vivek Gupta",
        "expected_dm": "Sharad Kumar Dwivedi",
    },
    # Pincodes that should return 404 (not in dataset)
    {
        "pincode": "999999",
        "expected_status": 404,
    },
    {
        "pincode": "123456",
        "expected_status": 404,
    },
    # Invalid pincodes that should return 400
    {
        "pincode": "00000",
        "expected_status": 400,
    },
    {
        "pincode": "abcdef",
        "expected_status": 400,
    },
    {
        "pincode": "012345",
        "expected_status": 400,
    },
    # Additional valid pincodes — may or may not be in the dataset
    {
        "pincode": "600001",
        "note": "Chennai Central — may or may not be present",
        "optional": True,
    },
    {
        "pincode": "500001",
        "note": "Hyderabad — may or may not be present",
        "optional": True,
    },
    {
        "pincode": "380001",
        "note": "Ahmedabad — may or may not be present",
        "optional": True,
    },
    {
        "pincode": "226001",
        "note": "Lucknow — may or may not be present",
        "optional": True,
    },
    {
        "pincode": "462001",
        "note": "Bhopal — may or may not be present",
        "optional": True,
    },
    {
        "pincode": "302001",
        "note": "Jaipur — may or may not be present",
        "optional": True,
    },
    {
        "pincode": "440001",
        "note": "Nagpur — may or may not be present",
        "optional": True,
    },
    {
        "pincode": "800001",
        "note": "Patna — may or may not be present",
        "optional": True,
    },
    {
        "pincode": "682001",
        "note": "Kochi — may or may not be present",
        "optional": True,
    },
    {
        "pincode": "751001",
        "note": "Bhubaneswar — may or may not be present",
        "optional": True,
    },
]


def fetch_json(url: str) -> tuple[int, Any]:
    """Return (status_code, parsed_json_or_None)."""
    try:
        with urllib.request.urlopen(url, timeout=10) as resp:
            body = resp.read().decode("utf-8")
            return resp.status, json.loads(body)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(body)
        except json.JSONDecodeError:
            return e.code, None
    except Exception as exc:
        print(f"  Network error: {exc}", file=sys.stderr)
        return -1, None


def get_representative(reps: list[dict[str, Any]], role: str) -> dict[str, Any] | None:
    for r in reps:
        if r.get("role") == role:
            return r
    return None


def run_tests() -> None:
    passed = 0
    failed = 0
    skipped = 0

    print(f"Running validation against {BASE_URL}\n")
    print("=" * 65)

    for case in TEST_CASES:
        pin = case["pincode"]
        url = f"{BASE_URL}/api/lookup?pin={pin}"
        note = case.get("note", "")
        optional = case.get("optional", False)

        status, data = fetch_json(url)

        # Cases where we only check HTTP status
        if "expected_status" in case:
            expected = case["expected_status"]
            ok = status == expected
            symbol = "PASS" if ok else "FAIL"
            print(f"[{symbol}] {pin} → HTTP {status} (expected {expected})")
            if ok:
                passed += 1
            else:
                failed += 1
            continue

        # Optional pincodes — just report what we got
        if optional:
            if status == 200 and data:
                loc = data.get("location", {})
                reps = data.get("representatives", [])
                print(f"[INFO] {pin} → {loc.get('state', '?')}, {loc.get('district', '?')} — {len(reps)} reps  {note}")
            elif status == 404:
                print(f"[INFO] {pin} → 404 Not found  {note}")
            else:
                print(f"[INFO] {pin} → HTTP {status}  {note}")
            skipped += 1
            continue

        # Full validation cases
        errors: list[str] = []

        if status != 200:
            errors.append(f"Expected HTTP 200, got {status}")
        elif data:
            loc = data.get("location", {})
            reps: list[dict[str, Any]] = data.get("representatives", [])

            if loc.get("state") != case.get("expected_state"):
                errors.append(f"State: expected '{case.get('expected_state')}', got '{loc.get('state')}'")
            if loc.get("district") != case.get("expected_district"):
                errors.append(f"District: expected '{case.get('expected_district')}', got '{loc.get('district')}'")
            if loc.get("lok_sabha_constituency") != case.get("expected_lok_sabha"):
                errors.append(
                    f"Lok Sabha: expected '{case.get('expected_lok_sabha')}', got '{loc.get('lok_sabha_constituency')}'"
                )

            mp = get_representative(reps, "mp")
            mla = get_representative(reps, "mla")
            dm = get_representative(reps, "dm")

            if mp is None:
                errors.append("No MP found in response")
            elif mp.get("full_name") != case.get("expected_mp"):
                errors.append(f"MP: expected '{case.get('expected_mp')}', got '{mp.get('full_name')}'")

            if mla is None:
                errors.append("No MLA found in response")
            elif mla.get("full_name") != case.get("expected_mla"):
                errors.append(f"MLA: expected '{case.get('expected_mla')}', got '{mla.get('full_name')}'")

            if dm is None:
                errors.append("No DM found in response")
            elif dm.get("full_name") != case.get("expected_dm"):
                errors.append(f"DM: expected '{case.get('expected_dm')}', got '{dm.get('full_name')}'")
        else:
            errors.append("Empty response body")

        if errors:
            print(f"[FAIL] {pin}")
            for err in errors:
                print(f"       - {err}")
            failed += 1
        else:
            loc = (data or {}).get("location", {})
            print(f"[PASS] {pin} → {loc.get('state')}, {loc.get('lok_sabha_constituency')}")
            passed += 1

    print("=" * 65)
    print(f"\nResults: {passed} passed, {failed} failed, {skipped} optional/info")

    if failed > 0:
        print("\nSome tests FAILED. Check the output above for details.")
        sys.exit(1)
    else:
        print("\nAll required tests PASSED.")


if __name__ == "__main__":
    run_tests()
