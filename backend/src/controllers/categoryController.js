import { Category } from '../models/Category.js';
import { isValidObjectId, sanitizeUpdateBody, handleDbError } from '../middleware/authMiddleware.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ user: req.user._id });
    res.json({ success: true, data: categories });
  } catch (error) {
    return handleDbError(res, error, 'Failed to retrieve categories');
  }
};

export const getCategoryById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid category ID format' });
    }
    const category = await Category.findOne({ _id: req.params.id, user: req.user._id });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, data: category });
  } catch (error) {
    return handleDbError(res, error, 'Failed to retrieve category');
  }
};

export const createCategory = async (req, res) => {
  try {
    if (!req.body.name || !req.body.name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const payload = sanitizeUpdateBody(req.body, ['_id', 'user', 'createdAt', 'updatedAt']);
    payload.user = req.user._id;
    if (!payload.type) payload.type = 'expense';
    if (!payload.color) payload.color = '#4F46E5';

    const category = await Category.create(payload);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    return handleDbError(res, error, 'Failed to create category');
  }
};

export const updateCategory = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid category ID format' });
    }

    const updateData = sanitizeUpdateBody(req.body);
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided for update' });
    }

    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, data: category });
  } catch (error) {
    return handleDbError(res, error, 'Failed to update category');
  }
};

export const deleteCategory = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid category ID format' });
    }
    const category = await Category.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    return handleDbError(res, error, 'Failed to delete category');
  }
};
