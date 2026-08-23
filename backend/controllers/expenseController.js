const mongoose = require("mongoose");
const Expense = require("../models/Expense");

// =========================
// GET ALL EXPENSES
// =========================

const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ expense_date: -1, _id: -1 });

    res.json(expenses);
  } catch (error) {
    console.error("GET expenses error:", error);

    res.status(500).json({
      error: "Database query failed",
    });
  }
};

// =========================
// CREATE EXPENSE
// =========================

const createExpense = async (req, res) => {
  try {
    const { amount, category, description, expense_date } = req.body;

    const expense = await Expense.create({
      amount: Number(amount),
      category,
      description,
      expense_date,
    });

    res.status(201).json({
      message: "Expense created successfully",
      id: expense._id,
    });
  } catch (error) {
    console.error("CREATE expense error:", error);

    res.status(500).json({
      error: "Failed to create expense",
    });
  }
};

// =========================
// UPDATE EXPENSE
// =========================

const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const { amount, category, description, expense_date } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        error: "Expense not found",
      });
    }

    const expense = await Expense.findByIdAndUpdate(
      id,
      { amount: Number(amount), category, description, expense_date },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({
        error: "Expense not found",
      });
    }

    res.json({
      message: "Expense updated successfully",
    });
  } catch (error) {
    console.error("UPDATE expense error:", error);

    res.status(500).json({
      error: "Failed to update expense",
    });
  }
};

// =========================
// DELETE EXPENSE
// =========================

const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        error: "Expense not found",
      });
    }

    const expense = await Expense.findByIdAndDelete(id);

    if (!expense) {
      return res.status(404).json({
        error: "Expense not found",
      });
    }

    res.json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("DELETE expense error:", error);

    res.status(500).json({
      error: "Failed to delete expense",
    });
  }
};

// =========================
// SUMMARY
// =========================

const getSummary = async (req, res) => {
  try {
    const summary = await Expense.aggregate([
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          total: { $sum: "$amount" },
          average: { $avg: "$amount" },
        },
      },
    ]);

    if (summary.length === 0) {
      return res.json({
        count: 0,
        total: 0,
        average: 0,
      });
    }

    res.json({
      count: summary[0].count,
      total: summary[0].total,
      average: summary[0].average,
    });
  } catch (error) {
    console.error("SUMMARY error:", error);

    res.status(500).json({
      error: "Failed to fetch summary",
    });
  }
};

// =========================
// CATEGORY BREAKDOWN
// =========================

const getCategories = async (req, res) => {
  try {
    const categories = await Expense.aggregate([
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
        },
      },
      {
        $project: {
          _id: 0,
          category: "$_id",
          total: 1,
        },
      },
      {
        $sort: { total: -1 },
      },
    ]);

    res.json(categories);
  } catch (error) {
    console.error("CATEGORIES error:", error);

    res.status(500).json({
      error: "Failed to fetch categories",
    });
  }
};

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSummary,
  getCategories,
};
