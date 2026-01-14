require("dotenv").config();
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = "1d";

function generateToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
    }
  );
}

function verifyToken(token) {
  if (!token) {
    throw new Error("Token missing");
  }

  return jwt.verify(token, JWT_SECRET);
}

module.exports = { generateToken, verifyToken };
