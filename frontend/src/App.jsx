import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

const filterFields = ["end_year", "topic", "sector", "region", "pestle", "source", "country"];
const chartColors = ["#0f766e", "#f97316", "#2563eb", "#ca8a04", "#dc2626", "#7c3aed", "#0891b2", "#16a34a", "#4f46e5", "#db2777"];

const emptyFilters = {
  end_year: "",
  topic: "",
  sector: "",
  region: "",
  pestle: "",
  source: "",
  country: ""
};

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <p>{label}</p>
      <h3>{value}</h3>
    </div>
  );
}

function SelectFilter({ label, value, options, onChange }) {
  return (
    <label className="filter-item">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map((opt) => (
          <option key={String(opt)} value={String(opt)}>
            {String(opt)}
          </option>
        ))}
      </select>
    </label>
  );
}

function DisabledFilter({ label, note }) {
  return (
    <label className="filter-item">
      <span>{label}</span>
      <select value="" disabled>
        <option>{note}</option>
      </select>
    </label>
  );
}

function App() {
  const [filters, setFilters] = useState(emptyFilters);
  const [options, setOptions] = useState({});
  const [stats, setStats] = useState({ total: 0, avgIntensity: 0, avgLikelihood: 0, avgRelevance: 0 });
  const [tableData, setTableData] = useState([]);
  const [charts, setCharts] = useState({
    intensityTopic: [],
    likelihoodRegion: [],
    relevanceCountry: [],
    yearTrend: [],
    sectorDistribution: [],
    pestleDistribution: []
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    filterFields.forEach((f) => {
      if (filters[f]) params.set(f, filters[f]);
    });
    params.set("page", String(page));
    params.set("limit", "15");
    return params.toString();
  }, [filters, page]);

  useEffect(() => {
    axios.get(`${API_BASE}/filters`).then((res) => setOptions(res.data)).catch(() => setOptions({}));
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get(`${API_BASE}/stats?${query}`),
      axios.get(`${API_BASE}/insights?${query}`),
      axios.get(`${API_BASE}/charts/intensity-topic?${query}`),
      axios.get(`${API_BASE}/charts/likelihood-region?${query}`),
      axios.get(`${API_BASE}/charts/relevance-country?${query}`),
      axios.get(`${API_BASE}/charts/year-trend?${query}`),
      axios.get(`${API_BASE}/charts/sector-distribution?${query}`),
      axios.get(`${API_BASE}/charts/pestle-distribution?${query}`)
    ])
      .then(([statsRes, insightsRes, c1, c2, c3, c4, c5, c6]) => {
        setStats(statsRes.data || {});
        setTableData(insightsRes.data?.data || []);
        setTotalPages(insightsRes.data?.totalPages || 1);
        setCharts({
          intensityTopic: c1.data || [],
          likelihoodRegion: c2.data || [],
          relevanceCountry: c3.data || [],
          yearTrend: c4.data || [],
          sectorDistribution: c5.data || [],
          pestleDistribution: c6.data || []
        });
      })
      .finally(() => setLoading(false));
  }, [query]);

  const setFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="page">
      <header className="header">
        <h1>Blackcoffer Visualization Dashboard</h1>
        <p>Dataset-driven insights with MongoDB + Node.js + React</p>
      </header>

      <section className="filters">
        {filterFields.map((field) => (
          <SelectFilter
            key={field}
            label={field.replace("_", " ").toUpperCase()}
            value={filters[field]}
            options={options[field] || []}
            onChange={(val) => setFilter(field, val)}
          />
        ))}
        <DisabledFilter label="CITY" note="Not available in dataset" />
        <DisabledFilter label="SWOT" note="Not available in dataset" />
        <button
          className="reset-btn"
          onClick={() => {
            setFilters(emptyFilters);
            setPage(1);
          }}
        >
          Reset Filters
        </button>
      </section>

      <section className="stats-grid">
        <StatCard label="Total Records" value={stats.total ?? 0} />
        <StatCard label="Avg Intensity" value={stats.avgIntensity ?? 0} />
        <StatCard label="Avg Likelihood" value={stats.avgLikelihood ?? 0} />
        <StatCard label="Avg Relevance" value={stats.avgRelevance ?? 0} />
      </section>

      <section className="charts-grid">
        <article className="card">
          <h2>Intensity by Topic</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={charts.intensityTopic}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" hide />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#0f766e" name="Avg Intensity" />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="card">
          <h2>Likelihood by Region</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={charts.likelihoodRegion}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" hide />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#f97316" name="Avg Likelihood" />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="card">
          <h2>Relevance by Country</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={charts.relevanceCountry}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" hide />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#2563eb" name="Avg Relevance" />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="card">
          <h2>Year Trend (End Year vs Avg Intensity)</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={charts.yearTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#dc2626" name="Avg Intensity" />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="card">
          <h2>Sector Distribution</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={charts.sectorDistribution} dataKey="value" nameKey="label" outerRadius={100} label>
                {(charts.sectorDistribution || []).map((entry, idx) => (
                  <Cell key={entry.label} fill={chartColors[idx % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </article>

        <article className="card">
          <h2>Pestle Distribution</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={charts.pestleDistribution} dataKey="value" nameKey="label" outerRadius={100} label>
                {(charts.pestleDistribution || []).map((entry, idx) => (
                  <Cell key={entry.label} fill={chartColors[idx % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </article>

        <article className="card note-card">
          <h2>Dataset Note</h2>
          <p>`city` and `swot` fields are not available in the provided `jsondata.json`, so they are shown as disabled controls.</p>
          <p>All visuals are generated only from provided fields as required.</p>
        </article>
      </section>

      <section className="card">
        <h2>Insights Table</h2>
        {loading ? <p>Loading...</p> : null}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Topic</th>
                <th>Sector</th>
                <th>Region</th>
                <th>Country</th>
                <th>Intensity</th>
                <th>Likelihood</th>
                <th>Relevance</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((row) => (
                <tr key={row._id}>
                  <td>{row.title || "-"}</td>
                  <td>{row.topic || "-"}</td>
                  <td>{row.sector || "-"}</td>
                  <td>{row.region || "-"}</td>
                  <td>{row.country || "-"}</td>
                  <td>{row.intensity ?? "-"}</td>
                  <td>{row.likelihood ?? "-"}</td>
                  <td>{row.relevance ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      </section>
    </div>
  );
}

export default App;
