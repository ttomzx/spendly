const express = require("express");

const {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSummary,
  getCategories,
} = require("../controllers/expenseController");

const router = express.Router();

// GET /api/expenses
router.get("/", getExpenses);

// GET /api/expenses/summary
router.get("/summary", getSummary);

// GET /api/expenses/categories
router.get("/categories", getCategories);

// POST /api/expenses
router.post("/", createExpense);

// PUT /api/expenses/:id
router.put("/:id", updateExpense);

// DELETE /api/expenses/:id
router.delete("/:id", deleteExpense);

module.exports = router;
