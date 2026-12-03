"""Build dashboard JSON from the included decoded CSV or a decoded Excel workbook."""
import csv
import json
import sys
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
csv_path = root / "public/data/student_dropout_decoded.csv"
src = Path(sys.argv[1]) if len(sys.argv) > 1 else csv_path

def csv_value(value):
    # Restore the numeric cell types that a CSV export represents as text.
    try:
        return int(value)
    except ValueError:
        try:
            return float(value)
        except ValueError:
            return value

if src.suffix.lower() == ".xlsx":
    import openpyxl
    wb = openpyxl.load_workbook(src, read_only=True, data_only=True)
    rows = list(wb.active.iter_rows(values_only=True))
    wb.close()
elif src.suffix.lower() == ".csv":
    with src.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f)
        rows = [next(reader)] + [[csv_value(v) for v in row] for row in reader if any(row)]
else:
    raise SystemExit("Pass a decoded .csv or .xlsx file.")

header = [str(c).strip() for c in rows[0]]
data = [dict(zip(header, r)) for r in rows[1:] if any(v is not None for v in r)]

# Cleaning checks: missing values / duplicates
missing = sum(1 for d in data for v in d.values() if v is None or v == "")
dupes = len(data) - len({tuple(d.values()) for d in data})
print(f"rows={len(data)} missing_cells={missing} exact_duplicate_rows={dupes}")

def cats(col):
    counts = Counter(d[col] for d in data)
    return sorted(counts, key=lambda label: (-counts[label], label))

dims = {k: cats(k) for k in ["Course", "Marital status", "Application mode"]}
yn = lambda v: 1 if v == "Yes" else 0
targets = ["Dropout", "Enrolled", "Graduate"]
fields = ["course","evening","male","age","scholar","debtor","tuitionOk","intl","displaced",
          "special","marital","appMode","admGrade","prevGrade","e1","a1","g1","e2","a2","g2",
          "unemp","infl","gdp","target","ev1","appOrder","firstGen","cred1"]
# Parent qualification codes that denote any higher-education degree (UCI codebook)
HIGHER_ED = {2, 3, 4, 5, 6, 40, 41, 42, 43, 44}
first_gen = lambda d: 0 if int(d["Mother's qualification"]) in HIGHER_ED or int(d["Father's qualification"]) in HIGHER_ED else 1
out = []
for d in data:
    out.append([
        dims["Course"].index(d["Course"]), 1 if d["Daytime/evening attendance"] == "Evening" else 0,
        1 if d["Gender"] == "Male" else 0, d["Age at enrollment"], yn(d["Scholarship holder"]),
        yn(d["Debtor"]), yn(d["Tuition fees up to date"]), yn(d["International"]), yn(d["Displaced"]),
        yn(d["Educational special needs"]), dims["Marital status"].index(d["Marital status"]),
        dims["Application mode"].index(d["Application mode"]), round(d["Admission grade"], 1),
        round(d["Previous qualification (grade)"], 1),
        d["Curricular units 1st sem (enrolled)"], d["Curricular units 1st sem (approved)"],
        round(d["Curricular units 1st sem (grade)"], 2),
        d["Curricular units 2nd sem (enrolled)"], d["Curricular units 2nd sem (approved)"],
        round(d["Curricular units 2nd sem (grade)"], 2),
        d["Unemployment rate"], d["Inflation rate"], d["GDP"], targets.index(d["Target"]),
        d["Curricular units 1st sem (evaluations)"], d["Application order"], first_gen(d),
        d["Curricular units 1st sem (credited)"],
    ])
with (root / "src/data/students.json").open("w", encoding="utf-8") as f:
    json.dump({"fields": fields, "dims": dims, "targets": targets, "rows": out}, f, separators=(",", ":"))
print("wrote src/data/students.json")
if src.resolve() != csv_path:
    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=header)
        writer.writeheader()
        writer.writerows(data)
    print("wrote public/data/student_dropout_decoded.csv")
