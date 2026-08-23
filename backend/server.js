const express = require("express");
const cors = require("cors");
const connectDB = require("./db");

const expenseRoutes = require("./routes/expenseRoutes");

require("dotenv").config();

// Connect to Database
connectDB();

const app = express();


const PORT = process.env.PORT || 5000;

// =========================
// MIDDLEWARE
// =========================

app.use(cors());
app.use(express.json());

// =========================
// ROUTES
// =========================

app.use("/api/expenses", expenseRoutes);

// =========================
// HEALTH CHECK
// =========================

app.get("/", (req, res) => {
  res.json({
    message: "Spendly API is running",
  });
});

// =========================
// START SERVER
// =========================

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
