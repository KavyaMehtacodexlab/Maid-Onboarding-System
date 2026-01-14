require("dotenv").config();
const bcrypt = require("bcryptjs");
const User = require("../model/user.model");
const { generateToken, verifyToken } = require("../utils/jwt");

function sendToken(res, token, message) {
  res.status(200).json({
    success: true,
    message: message || "Operation successful",
    token,
  });
}

exports.register = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res
        .status(400)
        .json({ error: "Email,password and role are required." });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res
        .status(409)
        .json({ error: "A user with this email already exists." });
    }

    if (role === "maid" || role === "Maid") {
      const hashpass = await bcrypt.hash(password, 10);
      await User.create({ email, password: hashpass, role: "maid" });
      return res.status(201).json("Maid registered successfully");
    }

    if (role === "admin" || role === "Admin") {
      const hashpass = await bcrypt.hash(password, 10);
      await User.create({ email, password: hashpass, role: "admin" });
      return res.status(201).json("Admin registered successfully");
    }
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Internal Server error.Registration failed" });
  }
};

exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const adminUser = await User.findOne({ email, role: "admin" });

    if (!adminUser || adminUser.role !== "admin") {
      return res.status(401).json({ error: "Invalid admin credentials" });
    }
    const match = await bcrypt.compare(password, adminUser.password);
    if (!match) {
      return res.status(401).json({ error: "Password is wrong" });
    }

    const token = generateToken(adminUser);
    sendToken(res, token, "Admin login successful");
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Login Failed" });
  }
};

exports.maidLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const maid = await User.findOne({ email, role: "maid" });

    if (!maid) {
      return res.status(401).json({ error: "Invalid maid credentials" });
    }
    const match = await bcrypt.compare(password, maid.password);
    if (!match) {
      return res.status(401).json("Password is wrong");
    }

    const token = generateToken(maid);
    sendToken(res, token, "Maid login successful");
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Login Failed" });
  }
};

exports.protect = (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res
      .status(401)
      .json({ error: "Not authorized to access this route" });
  }

  try {
    const decoded = verifyToken(token);

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token or token expired" });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    return res.status(403).json({ error: "Forbidden: Admins only access" });
  }
};
