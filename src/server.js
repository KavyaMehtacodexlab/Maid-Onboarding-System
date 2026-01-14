const connectDB = require("./config/db");
require("dotenv").config();
const http = require("http");
const express = require("express");
const cors = require("cors");

const app = express();

connectDB();

require("./model/maidmodel");

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const authRoutes = require("./routes/auth.routes");
const maidroute = require("./routes/maidroute");

app.use("/api", authRoutes);
app.use("/api", maidroute);

const server = http.createServer(
  {
    keepAlive: true,
    keepAliveTimeout: 10000,
  },
  app
);

server.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});

module.exports = app;
