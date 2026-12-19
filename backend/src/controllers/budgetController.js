import { Budget } from '../models/Budget.js';
import { isValidObjectId, sanitizeUpdateBody, handleDbError } from '../middleware/authMiddleware.js';

export const getBudgets = async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.user._id });
    res.json({ success: true, data: budgets });
  } catch (error) {
    return handleDbError(res, error, 'Failed to retrieve budgets');
  }
};

export const getBudgetById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid budget ID format' });
    }
    const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }
    res.json({ success: true, data: budget });
  } catch (error) {
    return handleDbError(res, error, 'Failed to retrieve budget');
  }
};

export const createBudget = async (req, res) => {
  try {
    const { category, limit, period } = req.body;

    if (!category || !category.trim()) {
      return res.status(400).json({ success: false, message: 'Budget category is required' });
    }
    const numLimit = Number(limit);
    if (isNaN(numLimit) || numLimit <= 0) {
      return res.status(400).json({ success: false, message: 'Budget limit must be a positive number' });
    }
    if (period && !['monthly', 'yearly'].includes(period)) {
      return res.status(400).json({ success: false, message: 'Budget period must be monthly or yearly' });
    }

    let budget = await Budget.findOne({ user: req.user._id, category });
    if (budget) {
      budget.limit = numLimit;
      if (period) budget.period = period;
      await budget.save();
    } else {
      const payload = sanitizeUpdateBody({ category, limit: numLimit, period: period || 'monthly' });
      payload.user = req.user._id;
      budget = await Budget.create(payload);
    }
    res.status(201).json({ success: true, data: budget });
  } catch (error) {
    return handleDbError(res, error, 'Failed to create budget');
  }
};

export const updateBudget = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid budget ID format' });
    }

    if (req.body.limit !== undefined) {
      const numLimit = Number(req.body.limit);
      if (isNaN(numLimit) || numLimit <= 0) {
        return res.status(400).json({ success: false, message: 'Budget limit must be a positive number' });
      }
      req.body.limit = numLimit;
    }

    const updateData = sanitizeUpdateBody(req.body);
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided for update' });
    }

    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );
    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }
    res.json({ success: true, data: budget });
  } catch (error) {
    return handleDbError(res, error, 'Failed to update budget');
  }
};

export const deleteBudget = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid budget ID format' });
    }
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }
    res.json({ success: true, message: 'Budget deleted' });
  } catch (error) {
    return handleDbError(res, error, 'Failed to delete budget');
  }
};
