import React, { useEffect, useState } from "react";
import api from "../services/api";

function TableManagement() {
  const [tables, setTables] = useState([]);
  const [tableNumber, setTableNumber] = useState("");

  const loadTables = async () => {
    try {
      const res = await api.get("/tables");
      setTables(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load tables");
    }
  };

  const addTable = async () => {
    if (!tableNumber) {
      alert("Please enter table number");
      return;
    }

    await api.post("/tables", { tableNumber: Number(tableNumber) });
    setTableNumber("");
    loadTables();
  };

  useEffect(() => {
    loadTables();
  }, []);

  return (
    <div className="card">
      <h3>Table Management</h3>

      <input
        type="number"
        placeholder="Table Number"
        value={tableNumber}
        onChange={e => setTableNumber(e.target.value)}
      />

      <button onClick={addTable}>Add Table</button>

      <div style={{ marginTop: "10px" }}>
        {tables.map(t => (
          <div key={t.id}>
            Table {t.table_number} — <b>{t.status}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TableManagement;
