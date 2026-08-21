const pool = require("../db");

// =========================
// GET ALL EXPENSES
// =========================

const getExpenses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM expenses ORDER BY expense_date DESC, id DESC",
    );

    res.json(rows);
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

    const [result] = await pool.query(
      `
      INSERT INTO expenses
      (amount, category, description, expense_date)
      VALUES (?, ?, ?, ?)
      `,
      [amount, category, description, expense_date],
    );

    res.status(201).json({
      message: "Expense created successfully",
      id: result.insertId,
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

    const [result] = await pool.query(
      `
      UPDATE expenses
      SET
        amount = ?,
        category = ?,
        description = ?,
        expense_date = ?
      WHERE id = ?
      `,
      [amount, category, description, expense_date, id],
    );

    if (result.affectedRows === 0) {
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

    const [result] = await pool.query("DELETE FROM expenses WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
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
    const [rows] = await pool.query(`
      SELECT
        COUNT(*) AS count,
        COALESCE(SUM(amount), 0) AS total,
        COALESCE(AVG(amount), 0) AS average
      FROM expenses
    `);

    res.json(rows[0]);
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
    const [rows] = await pool.query(`
      SELECT
        category,
        SUM(amount) AS total
      FROM expenses
      GROUP BY category
      ORDER BY total DESC
    `);

    res.json(rows);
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
