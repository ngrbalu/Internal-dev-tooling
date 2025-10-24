import React, { useEffect, useState } from "react";
import axios from "axios";

export default function App() {
  const [runs, setRuns] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const res = await axios.get("http://localhost:4000/api/runs");
      setRuns(res.data);
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>🧰 Internal Dev Tooling Dashboard</h1>
      {runs.length === 0 ? (
        <p>No lint runs yet</p>
      ) : (
        runs.map((r) => (
          <div key={r.runId} style={{ border: "1px solid #ccc", margin: 10, padding: 10 }}>
            <h3>{r.file}</h3>
            <p>✅ Valid: {r.valid ? "Yes" : "No"}</p>
            <p>Time: {r.timestamp}</p>
            {!r.valid && <pre>{JSON.stringify(r.errors, null, 2)}</pre>}
          </div>
        ))
      )}
    </div>
  );
}
