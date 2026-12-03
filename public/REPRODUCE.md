# Reproduce Everyone Walks

This guide reproduces Team 4’s retention analysis and the interactive dashboard from the files in the public repository. Start with all cohort filters reset to match the figures below.

## 1. Obtain the data and code

Use Git, Python 3, and Node.js 20 with npm. Run the following commands from a terminal. All later commands run inside the cloned directory.

```sh
git clone https://github.com/CartezDew/everybody-walks.git
cd everybody-walks
```

The included analysis dataset is `public/data/student_dropout_decoded.csv`. It contains one row per student, with readable labels for fields such as program, tuition status, and outcome. The 4,424 records come from the Polytechnic Institute of Portalegre. Outcomes were recorded at the end of each student’s normal program length. [Download the team’s CSV](https://github.com/CartezDew/everybody-walks/raw/refs/heads/main/public/data/student_dropout_decoded.csv) · [Original UCI dataset and codebook](https://doi.org/10.24432/C5MC89) · [CC BY 4.0 license](https://creativecommons.org/licenses/by/4.0/)

## 2. Prepare the dashboard data

```sh
python3 scripts/prepare_data.py
```

The script reads the included CSV using Python’s standard library. It checks for missing cells and exact duplicate rows, maps category labels and yes/no fields into compact codes, and writes the records and their category dictionaries to `src/data/students.json`. It retains students with zero enrolled units. First-semester grades in the dashboard JSON are rounded to two decimal places. Pass rates use unit counts.

The expected check is `rows=4424 missing_cells=0 exact_duplicate_rows=0`. The repository already includes the prepared JSON, so the dashboard also runs immediately after installing its JavaScript dependencies.

## 3. Recalculate the main results

Save the following as `check_results.py` in the repository root and run `python3 check_results.py`. It reads the CSV directly and independently verifies the numbers displayed by the dashboard.

```python
import csv
from collections import Counter

with open("public/data/student_dropout_decoded.csv", encoding="utf-8", newline="") as f:
    students = list(csv.DictReader(f))

def behind(student):
    return student["Tuition fees up to date"] == "No"

def low_pass(student):
    enrolled = int(student["Curricular units 1st sem (enrolled)"])
    approved = int(student["Curricular units 1st sem (approved)"])
    return enrolled > 0 and 2 * approved < enrolled

def departures(group):
    return sum(student["Target"] == "Dropout" for student in group)

outcomes = Counter(s["Target"] for s in students)
assert outcomes == {"Graduate": 2209, "Dropout": 1421, "Enrolled": 794}
for outcome, count in outcomes.items():
    print(f"{outcome}: {count:,} of {len(students):,} ({count / len(students):.1%})")

late = [s for s in students if behind(s)]
current = [s for s in students if not behind(s)]
invited = [s for s in students if behind(s) or low_pass(s)]
for name, group in [("Tuition behind", late), ("Tuition current", current)]:
    print(f"{name}: {departures(group):,} of {len(group):,} dropped out "
          f"({departures(group) / len(group):.1%})")

assert (len(late), departures(late)) == (528, 457)
assert (len(current), departures(current)) == (3896, 964)
assert (len(invited), departures(invited)) == (1115, 919)
print(f"Outreach workload: {len(invited) / len(students):.1%}")
print(f"Coverage of recorded dropouts: {departures(invited) / outcomes['Dropout']:.1%}")
```

| Dashboard view | Full-cohort result |
| --- | --- |
| Summary | 49.9% graduated, 32.1% dropped out, and 17.9% were still enrolled. |
| University leadership | 86.6% of students behind on tuition dropped out, compared with 24.7% of tuition-current students. Both denominators include students still enrolled. |
| Outreach planner → Tuition or grades | With **Any sign** selected and the appointment limit off, 1,115 students meet the rule (25.2% workload). They include 919 of the 1,421 recorded dropouts (64.7% coverage). |

The outreach rule counts each student once even when both conditions apply. Students with zero first-semester units have an undefined pass rate and can still qualify through tuition status. Coverage measures overlap with historical departures. Any retention gain shown by the simulator depends on the user’s outreach assumption.

## 4. Run the dashboard

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The landing page shows the cohort summary and University leadership workspace. Choose **Data explorer** for the underlying figures or **Outreach planner** to test the combined rule.

To build and inspect the production version, stop the development server with Ctrl+C and run:

```sh
npm run build
npm run preview
```

Open the preview URL printed in the terminal. Netlify publishes the generated `dist/` directory. [Live dashboard](https://msa-8030-team-4.netlify.app/)

## 5. Locate the editable analysis and visualization files

| File | What to edit or inspect |
| --- | --- |
| `scripts/prepare_data.py` | Data preparation, quality checks, label encoding, and exported fields |
| `src/lib/data.js` | Cohort filters, outcome counts, pass-rate groups, and 95% Wilson intervals |
| `src/App.jsx` | Dashboard sections and the comparisons calculated for them |
| `src/components/Workspaces.jsx` | Role-specific figures and summaries |
| `src/components/charts.jsx` and `src/components/SignalCharts.jsx` | Chart rendering, labels, tables, and interactive details |
| `src/components/FlagBuilder.jsx` | Outreach rules, workload, coverage, and scenario assumptions |
| `src/components/Recommendations.jsx` | Evidence and cohort calculations for the administrative recommendations |
