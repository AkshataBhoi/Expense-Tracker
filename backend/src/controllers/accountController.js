import { Account } from '../models/Account.js';
import { Transaction } from '../models/Transaction.js';
import { Recurring } from '../models/Recurring.js';
import { isValidObjectId, sanitizeUpdateBody, handleDbError } from '../middleware/authMiddleware.js';
import { runWithOptionalTransaction } from '../utils/accountBalance.js';

const ALLOWED_ACCOUNT_TYPES = ['cash', 'bank', 'credit', 'savings'];

export const getAccounts = async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.user._id });
    res.json({ success: true, data: accounts });
  } catch (error) {
    return handleDbError(res, error, 'Failed to retrieve accounts');
  }
};

export const getAccountById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid account ID format' });
    }
    const account = await Account.findOne({ _id: req.params.id, user: req.user._id });
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    res.json({ success: true, data: account });
  } catch (error) {
    return handleDbError(res, error, 'Failed to retrieve account');
  }
};

export const createAccount = async (req, res) => {
  try {
    if (!req.body.name || !req.body.name.trim()) {
      return res.status(400).json({ success: false, message: 'Account name is required' });
    }
    if (!req.body.type || !ALLOWED_ACCOUNT_TYPES.includes(req.body.type)) {
      return res.status(400).json({
        success: false,
        message: `Account type must be one of: ${ALLOWED_ACCOUNT_TYPES.join(', ')}`,
      });
    }

    const payload = sanitizeUpdateBody(req.body, ['_id', 'user', 'createdAt', 'updatedAt']);
    payload.user = req.user._id;
    if (payload.balance === undefined || payload.balance === null) payload.balance = 0;
    if (payload.isDefault === undefined) payload.isDefault = false;

    const account = await Account.create(payload);
    res.status(201).json({ success: true, data: account });
  } catch (error) {
    return handleDbError(res, error, 'Failed to create account');
  }
};

export const updateAccount = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid account ID format' });
    }

    const updateData = sanitizeUpdateBody(req.body);
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided for update' });
    }

    const account = await runWithOptionalTransaction(async (session) => {
      const opts = session ? { session } : {};
      const existing = await Account.findOne({ _id: req.params.id, user: req.user._id }, null, opts);
      if (!existing) {
        const err = new Error('Account not found');
        err.statusCode = 404;
        throw err;
      }

      const previousName = existing.name;
      Object.assign(existing, updateData);
      await existing.save(opts);

      if (updateData.name && existing.name !== previousName) {
        await Promise.all([
          Transaction.updateMany(
            { user: req.user._id, account: previousName },
            { $set: { account: existing.name } },
            opts
          ),
          Recurring.updateMany(
            { user: req.user._id, account: previousName },
            { $set: { account: existing.name } },
            opts
          ),
        ]);
      }

      return existing;
    });

    res.json({ success: true, data: account });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return handleDbError(res, error, 'Failed to update account');
  }
};

export const deleteAccount = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid account ID format' });
    }
    const account = await Account.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    return handleDbError(res, error, 'Failed to delete account');
  }
};
