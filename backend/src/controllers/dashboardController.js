import { Transaction } from '../models/Transaction.js';
import { Budget } from '../models/Budget.js';
import { Recurring } from '../models/Recurring.js';
import { handleDbError } from '../middleware/authMiddleware.js';

export const getDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;
    const [transactions, budgets, recurring] = await Promise.all([
      Transaction.find({ user: userId }),
      Budget.find({ user: userId }),
      Recurring.find({ user: userId }),
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(t => {
      if (t.type === 'income') totalIncome += t.amount;
      else totalExpense += t.amount;
    });

    const totalBalance = totalIncome - totalExpense;
    const totalSavings = Math.max(0, totalBalance);
    const savingsRate = totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0;

    res.json({
      success: true,
      data: {
        summary: {
          totalBalance,
          totalIncome,
          totalExpense,
          totalSavings,
          savingsRate,
        },
        budgetsCount: budgets.length,
        recurringCount: recurring.length,
        transactionsCount: transactions.length,
      },
    });
  } catch (error) {
    return handleDbError(res, error, 'Failed to load dashboard data');
  }
};

export const getSummary = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id });
    let totalIncome = 0;
    let totalExpense = 0;
    transactions.forEach(t => {
      if (t.type === 'income') totalIncome += t.amount;
      else totalExpense += t.amount;
    });
    res.json({
      success: true,
      data: {
        totalBalance: totalIncome - totalExpense,
        totalIncome,
        totalExpense,
        savingsRate: totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0,
      },
    });
  } catch (error) {
    return handleDbError(res, error, 'Failed to load summary');
  }
};

export const getUpcomingRecurring = async (req, res) => {
  try {
    const recurring = await Recurring.find({ user: req.user._id }).sort({ nextDate: 1 });
    res.json({ success: true, data: recurring });
  } catch (error) {
    return handleDbError(res, error, 'Failed to load upcoming recurring payments');
  }
};
