import express from "express";
import pool from "../db.js";

const router = express.Router();

// POST /api/enquiries -> Website nundi kotha booking enquiry save cheyyadaniki
router.post("/", async (req, res) => {
  try {
    const {
      fullName,
      phone,
      email = "",
      checkIn,
      checkOut,
      guests = 2,
      villaType = "Full Luxury Villa",
      message = "",
    } = req.body;

    if (!fullName || !phone || !checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        error: "fullName, phone, checkIn, and checkOut are required",
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO enquiries
        (full_name, phone, email, check_in, check_out, guests, villa_type, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [fullName.trim(), phone.trim(), email.trim(), checkIn, checkOut, Number(guests), villaType, message.trim()]
    );

    return res.status(201).json({
      success: true,
      message: "Booking enquiry received",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Error creating enquiry:", error);
    return res.status(500).json({ success: false, error: "Server error while saving enquiry" });
  }
});

// GET /api/enquiries -> Anni enquiries fetch cheyyadaniki
router.get("/", async (req, res) => {
  try {
    const { status } = req.query;
    let query = "SELECT * FROM enquiries";
    const params = [];

    if (status && ["PENDING", "CONFIRMED", "CANCELLED"].includes(status.toUpperCase())) {
      query += " WHERE status = ?";
      params.push(status.toUpperCase());
    }

    query += " ORDER BY created_at DESC";
    const [rows] = await pool.execute(query, params);

    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Error fetching enquiries:", error);
    return res.status(500).json({ success: false, error: "Server error while fetching enquiries" });
  }
});

// PATCH /api/enquiries/:id/status -> Booking status update cheyyadaniki
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowedStatuses = ["PENDING", "CONFIRMED", "CANCELLED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: "Invalid status value" });
    }

    const [result] = await pool.execute(
      "UPDATE enquiries SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: "Enquiry not found" });
    }

    return res.json({ success: true, message: `Status updated to ${status}` });
  } catch (error) {
    console.error("Error updating status:", error);
    return res.status(500).json({ success: false, error: "Server error while updating status" });
  }
});

export default router;