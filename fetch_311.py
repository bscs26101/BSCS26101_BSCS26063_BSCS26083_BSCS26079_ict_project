"""Fills complaints_last_month in data/areas.json with the number of DSNY
311 service requests per community district for June 2026.
Run from the project's main folder:  python fetch_311.py
Source: NYC Open Data, '311 Service Requests from 2020 to Present' (erm2-nwe9)."""
import json, os, ssl, sys, urllib.parse, urllib.request

START, END = "2026-06-01T00:00:00", "2026-07-01T00:00:00"
BASE = "https://data.cityofnewyork.us/resource/erm2-nwe9.json"
HERE = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(HERE, "data", "areas.json")

def to_district_id(board_text):
    """'01 MANHATTAN' -> 'MN01'. Returns None for 'Unspecified' etc."""
    parts = board_text.strip().upper().split(" ", 1)
    if len(parts) != 2 or not parts[0].isdigit():
        return None
    n, boro = int(parts[0]), parts[1]
    if boro == "MANHATTAN": return f"MN{n:02d}"
    if boro == "BRONX": return f"BX{n:02d}"
    if boro == "STATEN ISLAND": return f"SI{n:02d}"
    if boro == "BROOKLYN":
        return f"BKN{n:02d}" if n in (1,2,3,4,5,8,9,16,17) else f"BKS{n:02d}"
    if boro == "QUEENS":
        return f"QW{n:02d}" if n in (1,2,3,4,5,6,9) else f"QE{n:02d}"
    return None

def download(url):
    """Try a normal secure connection first. If the certificate check fails
    (common on school/home networks), retry without the check. This is safe
    here because the data is public and we only read it."""
    try:
        with urllib.request.urlopen(url, timeout=60) as r:
            return json.load(r)
    except (ssl.SSLError, urllib.error.URLError) as first_error:
        print("Normal connection failed:", first_error)
        print("Retrying without the certificate check...")
        context = ssl._create_unverified_context()
        with urllib.request.urlopen(url, timeout=60, context=context) as r:
            return json.load(r)

def main():
    query = {
        "$select": "community_board, count(*) as total",
        "$where": f"agency='DSNY' AND created_date >= '{START}' AND created_date < '{END}'",
        "$group": "community_board",
        "$limit": "500",
    }
    url = BASE + "?" + urllib.parse.urlencode(query)
    try:
        result = download(url)
    except Exception as e:
        print("\nCould not download the 311 data:", e)
        print("Try your phone hotspot, then run the script again.")
        sys.exit(1)

    counts = {}
    for row in result:
        did = to_district_id(row.get("community_board", ""))
        if did:
            counts[did] = counts.get(did, 0) + int(row["total"])

    with open(DATA_FILE) as f:
        areas = json.load(f)
    for a in areas:
        a["complaints_last_month"] = counts.get(a["id"])
        if a["complaints_last_month"] is not None and "311" not in a["source"]:
            a["source"] += "; 311 Service Requests 2020-present (NYC Open Data), DSNY, June 2026"
    with open(DATA_FILE, "w") as f:
        json.dump(areas, f, indent=2)
    filled = sum(a["complaints_last_month"] is not None for a in areas)
    print("Done. Districts with complaints filled:", filled, "of", len(areas))

if __name__ == "__main__":
    main()