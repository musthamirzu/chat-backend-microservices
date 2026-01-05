

const jwt = require("jsonwebtoken");

module.exports = function verifyJwt(token) {
  if (!token) return null;

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    console.error("JWT VERIFY FAILED:", err.message);
    return null;
  }
};
