const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;


router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ username, password: hashed });
    res.json({ message: "User registered" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.post("/login", async (req, res) => {
  console.log("/auth/login HIT");

  try {
    console.log(" Request body:", req.body);

    const { username, password } = req.body;

    const user = await User.findOne({ username });
    console.log(" User found:", user);

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    console.log("🔑 Password match:", match);

    if (!match) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    console.log(" Token generated");

    return res.json({ token });

  } catch (err) {
    console.error(" LOGIN ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
});


module.exports = router;
