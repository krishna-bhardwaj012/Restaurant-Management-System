import React, { useEffect, useState } from "react";
import api from "../services/api";

function MenuManagement() {
  const [menu, setMenu] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");

  const loadMenu = async () => {
    try {
      const res = await api.get("/menu");
      setMenu(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load menu");
    }
  };

  const addItem = async () => {
    if (!name || !price || !category) {
      alert("All fields required");
      return;
    }

    await api.post("/menu", { name, price, category });
    setName("");
    setPrice("");
    setCategory("");
    loadMenu();
  };

  useEffect(() => {
    loadMenu();
  }, []);

  return (
    <div className="card">
      <h3>Menu Management</h3>

      <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} />
      <input placeholder="Category" value={category} onChange={e => setCategory(e.target.value)} />

      <button onClick={addItem}>Add Item</button>

      <div style={{ marginTop: "10px" }}>
        {menu.map(m => (
          <div key={m.id}>
            {m.name} — ₹{m.price}
          </div>
        ))}
      </div>
    </div>
  );
}

export default MenuManagement;
