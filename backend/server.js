
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Test API
app.get("/", (req, res) => {
  res.send("StayFinder Backend is Running!");
});

// Database Test
app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      success: true,
      message: "Database Connected Successfully",
      time: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - All Hotels
app.get("/api/hotels", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM hotels ORDER BY id DESC");
    res.json({ success: true, hotels: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Single Hotel
app.get("/api/hotels/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM hotels WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Hotel not found" });
    }

    res.json({ success: true, hotel: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST - Add Hotel
app.post("/api/hotels", async (req, res) => {
  try {
    const { title, description, price, latitude, longitude, image } = req.body;

    const result = await pool.query(
      `INSERT INTO hotels (title, description, price, latitude, longitude, image)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, description, price, latitude || null, longitude || null, image || null]
    );

    res.status(201).json({ success: true, hotel: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Update Hotel
app.put("/api/hotels/:id", async (req, res) => {
  try {
    const { title, description, price, latitude, longitude, image } = req.body;

    const result = await pool.query(
      `UPDATE hotels SET title=$1, description=$2, price=$3,
       latitude=$4, longitude=$5, image=$6
       WHERE id=$7 RETURNING *`,
      [title, description, price, latitude || null, longitude || null, image || null, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Hotel not found" });
    }

    res.json({ success: true, hotel: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE - Delete Hotel
app.delete("/api/hotels/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM hotels WHERE id=$1 RETURNING *",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Hotel not found" });
    }

    res.json({ success: true, message: "Hotel deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
