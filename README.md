# Blackcoffer Visualization Dashboard

This project implements the assignment using:
- Backend: Node.js + Express + MongoDB
- Frontend: React + Recharts
- Data source: `jsondata.json` (provided)

## Assignment Coverage Checklist

- Use given JSON data: Done
- Create MongoDB database from JSON: Done
- Create API in Node.js/Python to read MongoDB: Done (Node.js + Express)
- Interactive visual dashboard: Done
- Important variables visualized:
  - Intensity: Done
  - Likelihood: Done
  - Relevance: Done
  - Year: Done (`end_year` trend)
  - Country: Done
  - Topics: Done
  - Region: Done
  - City: Not in provided JSON (shown as disabled filter with note)
- Required filters:
  - End Year: Done
  - Topic: Done
  - Sector: Done
  - Region: Done
  - PEST: Done (`pestle`)
  - Source: Done
  - SWOT: Not in provided JSON (shown as disabled filter with note)
  - Country: Done
  - City: Not in provided JSON (shown as disabled filter with note)

## Charts Included

- Bar chart: Average Intensity by Topic
- Bar chart: Average Likelihood by Region
- Bar chart: Average Relevance by Country
- Line chart: End Year vs Average Intensity trend
- Pie chart: Sector Distribution
- Pie chart: Pestle Distribution
- KPI cards: Total Records, Avg Intensity, Avg Likelihood, Avg Relevance
- Insights table with pagination

## 1) MongoDB setup and import

1. Install MongoDB Community Server, MongoDB Database Tools, and MongoDB Compass.
2. Start MongoDB service:

```powershell
net start MongoDB
```

3. Import JSON into MongoDB:

```powershell
mongoimport --db blackcoffer --collection insights --file "C:\Users\sachi\OneDrive\Desktop\NEW\jsondata.json" --jsonArray
```

4. Verify import:

```powershell
mongosh
use blackcoffer
db.insights.countDocuments()
db.insights.findOne()
```

5. Optional indexes for faster filters:

```javascript
db.insights.createIndex({ end_year: 1 })
db.insights.createIndex({ topic: 1 })
db.insights.createIndex({ sector: 1 })
db.insights.createIndex({ region: 1 })
db.insights.createIndex({ pestle: 1 })
db.insights.createIndex({ source: 1 })
db.insights.createIndex({ country: 1 })
```

## 2) Backend run

```powershell
cd backend
copy .env.example .env
npm install
npm run dev
```

Backend URL: `http://localhost:5000`

## 3) Frontend run

Open a second terminal:

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend URL: usually `http://localhost:5173`

## 4) API endpoints

- `GET /api/health`
- `GET /api/filters`
- `GET /api/insights?page=1&limit=15&topic=oil`
- `GET /api/stats`
- `GET /api/charts/intensity-topic`
- `GET /api/charts/likelihood-region`
- `GET /api/charts/relevance-country`
- `GET /api/charts/year-trend`
- `GET /api/charts/sector-distribution`
- `GET /api/charts/pestle-distribution`

## 5) Assignment note

The provided `jsondata.json` does **not** contain `city` and `swot` fields. This implementation uses only available fields from the given data, and keeps `City` and `SWOT` controls disabled to make the data limitation explicit.
