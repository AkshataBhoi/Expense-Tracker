import { Recurring } from '../models/Recurring.js';
import { isValidObjectId, sanitizeUpdateBody, handleDbError } from '../middleware/authMiddleware.js';

export const getRecurring = async (req, res) => {
  try {
    const recurring = await Recurring.find({ user: req.user._id });
    res.json({ success: true, data: recurring });
  } catch (error) {
    return handleDbError(res, error, 'Failed to retrieve recurring transactions');
  }
};

export const getRecurringById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid recurring ID format' });
    }
    const item = await Recurring.findOne({ _id: req.params.id, user: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Recurring transaction not found' });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    return handleDbError(res, error, 'Failed to retrieve recurring transaction');
  }
};

export const createRecurring = async (req, res) => {
  try {
    if (!req.body.title || !req.body.title.trim()) {
      return res.status(400).json({ success: false, message: 'Recurring title is required' });
    }
    const numAmount = Number(req.body.amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
    }
    if (!req.body.category || !req.body.category.trim()) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }
    if (!req.body.nextDate || !req.body.nextDate.trim()) {
      return res.status(400).json({ success: false, message: 'Next due date is required' });
    }
    if (req.body.frequency && !['weekly', 'monthly', 'yearly'].includes(req.body.frequency)) {
      return res.status(400).json({ success: false, message: 'Frequency must be weekly, monthly, or yearly' });
    }

    const payload = sanitizeUpdateBody(req.body, ['_id', 'user', 'createdAt', 'updatedAt']);
    payload.user = req.user._id;
    payload.amount = numAmount;
    if (!payload.type) payload.type = 'expense';
    if (!payload.frequency) payload.frequency = 'monthly';
    if (!payload.status) payload.status = 'active';

    const recurring = await Recurring.create(payload);
    res.status(201).json({ success: true, data: recurring });
  } catch (error) {
    return handleDbError(res, error, 'Failed to create recurring transaction');
  }
};

export const updateRecurring = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid recurring ID format' });
    }

    if (req.body.amount !== undefined) {
      const numAmount = Number(req.body.amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
      }
      req.body.amount = numAmount;
    }

    const updateData = sanitizeUpdateBody(req.body);
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided for update' });
    }

    const item = await Recurring.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );
    if (!item) {
      return res.status(404).json({ success: false, message: 'Recurring transaction not found' });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    return handleDbError(res, error, 'Failed to update recurring transaction');
  }
};

export const deleteRecurring = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid recurring ID format' });
    }
    const item = await Recurring.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Recurring transaction not found' });
    }
    res.json({ success: true, message: 'Recurring transaction deleted' });
  } catch (error) {
    return handleDbError(res, error, 'Failed to delete recurring transaction');
  }
};
