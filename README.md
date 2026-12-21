
# Street Cleaning Monitoring System (NYC DSNY)

ICT course project. A small web app for the New York City Department of Sanitation (DSNY) that helps staff see which community districts need cleaning first and track complaints.

**Live app:** [https://bscs26101bscs26063bscs26083bscs2607.vercel.app]

**Group members:** Fatima, Khadija, Areeba, Hijab

## What the app does
- **Home:** problem statement and the list of DSNY services.
- **Staff login:** demo accounts with different roles.
- **Complaints:** staff log complaints per district and update their status (Pending, In progress, Cleaned).
- **Dashboard:** summary numbers, top 5 priority districts, a bar chart of 311 requests and a pie chart of complaint statuses.

## Demo accounts
| Username | Password | Role | Can do |
|---|---|---|---|
| officer | officer123 | Area Officer | Add complaints, mark In progress |
| supervisor | super123 | Supervisor | Add complaints, change any status |
| admin | admin123 | Admin | Everything, plus delete complaints |

These accounts are for demonstration only.

## Data
- `data/areas.json`: DSNY Monthly Curbside Collection report (June 2026) for 59 community districts, plus the number of DSNY 311 requests per district for June 2026 (NYC Open Data).
- `data/services.json`: DSNY services from nyc.gov/dsny.
- `fetch_311.py`: script that counts the 311 requests per district and fills the data file.

Sources and limits are described in `docs/`.

## Priority score
Score (0 to 100) = 50% complaints (311 requests plus twice the staff complaints not yet cleaned) + 30% refuse tons + 20% low recycling rate. Each measure is divided by the highest district value.

## How to run
1. Open the folder in VS Code and install the Live Server extension.
2. Right-click `index.html` and choose **Open with Live Server**.
3. Opening the file by double-click does not work, because the pages load data files.

## Folder structure
```
index.html, login.html, complaints.html, dashboard.html
css/style.css
js/ auth.js, complaints.js, dashboard.js, priority.js
data/ areas.json, services.json
docs/ project documentation
fetch_311.py
```

## Limitations
- Complaints are saved in the browser only. A real system would use a database.
- The login is a demo, not secure authentication.
- The data covers one month (June 2026).
