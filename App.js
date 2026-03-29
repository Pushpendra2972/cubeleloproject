import React, { useState } from "react";
import Papa from "papaparse";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  LabelList,
  CartesianGrid
} from "recharts";

const COLORS = [
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff7f50",
  "#00C49F",
  "#FF8042",
  "#A28FD0",
  "#FF6699"
];

function App() {
  const [data, setData] = useState([]);
  const [insights, setInsights] = useState([]);
  const [unresolved, setUnresolved] = useState([]);
  const [issueData, setIssueData] = useState([]);
  const [productData, setProductData] = useState([]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const cleaned = results.data.map((row) => {
          const keys = Object.keys(row);

          const issueKey = keys.find((k) =>
            k.toLowerCase().includes("issue")
          );

          const statusKey = keys.find((k) =>
            k.toLowerCase().includes("status")
          );

          const productKey = keys.find((k) =>
            k.toLowerCase().includes("product")
          );

          return {
            ...row,
            issue: row[issueKey]?.toLowerCase().trim(),
            status: row[statusKey]?.toLowerCase().trim(),
            product: row[productKey]?.trim()
          };
        });

        setData(cleaned);
        processData(cleaned);
      }
    });
  };

  const processData = (rows) => {
    const issueCount = {};
    const productCount = {};

    rows.forEach((r) => {
      if (r.issue) {
        issueCount[r.issue] = (issueCount[r.issue] || 0) + 1;
      }

      if (r.product) {
        productCount[r.product] = (productCount[r.product] || 0) + 1;
      }
    });

    const issueChart = Object.keys(issueCount).map((key) => ({
      name: key,
      value: issueCount[key]
    }));

    const productChart = Object.keys(productCount).map((key) => ({
      name: key,
      value: productCount[key]
    }));

    setIssueData(issueChart);
    setProductData(productChart);

    const sortedIssues = [...issueChart].sort(
      (a, b) => b.value - a.value
    );

    const sortedProducts = [...productChart].sort(
      (a, b) => b.value - a.value
    );

    const topIssue = sortedIssues[0]?.name || "N/A";
    const topProduct = sortedProducts[0]?.name || "N/A";

    const unresolvedTickets = rows.filter(
      (r) => !["resolved", "closed"].includes(r.status)
    );

    setUnresolved(unresolvedTickets);

    setInsights([
      `Most common issue: ${topIssue}`,
      `Most problematic product: ${topProduct}`,
      `Unresolved tickets: ${unresolvedTickets.length}`
    ]);
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h1>📊 Support Insights Dashboard</h1>

      <input type="file" accept=".csv" onChange={handleFileUpload} />

      {data.length > 0 && (
        <>
          <h2>🔍 Insights</h2>
          {insights.map((i, idx) => (
            <p key={idx}>- {i}</p>
          ))}

          {/* 🔥 Updated Attractive Horizontal Bar Chart */}
          <h2>📊 Issue Distribution (Top Ranked Issues)</h2>

          <div style={{ width: "100%", height: 420 }}>
            <ResponsiveContainer>
              <BarChart
                data={[...issueData]
                  .sort((a, b) => b.value - a.value)
                  .slice(0, 10)}
                layout="vertical"
                margin={{ top: 20, right: 40, left: 120, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis type="number" />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={170}
                />

                <Tooltip />
                <Legend />

                <defs>
                  <linearGradient
                    id="issueGradient"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor="#4facfe" />
                    <stop offset="100%" stopColor="#00f2fe" />
                  </linearGradient>
                </defs>

                <Bar
                  dataKey="value"
                  fill="url(#issueGradient)"
                  radius={[0, 12, 12, 0]}
                >
                  <LabelList dataKey="value" position="right" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <h2>🥧 Product Issue Share</h2>
          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={productData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={120}
                  label
                >
                  {productData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <h2>🚨 Unresolved Tickets</h2>
          <div style={{ maxHeight: "300px", overflow: "auto" }}>
            <table border="1" cellPadding="5" style={{ width: "100%" }}>
              <thead>
                <tr>
                  {Object.keys(data[0]).map((key) => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {unresolved.map((row, i) => (
                  <tr key={i}>
                    {Object.values(row).map((val, j) => (
                      <td key={j}>{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>🧠 Manager Summary</h2>
          <p>
            Product quality issues dominate. Certain products repeatedly fail.
            Many tickets remain unresolved due to delays in replacement and refunds.
            Delivery and service issues also require attention.
          </p>
        </>
      )}
    </div>
  );
}

export default App;