import pool from "../config/mysql.js";

export const vendorBasics = async function (req, res) {
  try {
    const { shopName, email, phone, city, address, description } = req.body;

    if (!shopName || !email || !phone || !address || !city) {
      return res.status(400).json({ status: false, message: "Missing required basic fields" });
    }

    const mongoUserId = req.user.id;

    const [result] = await pool.execute(
      `INSERT INTO vendors (mongo_id, email, shop_name, phone, address, city, description, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [mongoUserId, email, shopName, phone, address, city, description, "basics"]
    );
    return res.status(201).json({
      status: true,
      message: "Vendor basic info saved",
      vendorProfileId: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Failed to save vendor basic info",
      error: error.message,
    });
  }
};
