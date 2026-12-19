import { Transaction } from '../models/Transaction.js';
import { Account } from '../models/Account.js';
import { isValidObjectId, sanitizeUpdateBody, handleDbError } from '../middleware/authMiddleware.js';
import { computeTransactionBalanceDelta, runWithOptionalTransaction } from '../utils/accountBalance.js';

const REQUIRED_CREATE_FIELDS = ['description', 'amount', 'type', 'category'];
const ALLOWED_TYPES = ['income', 'expense'];
const ALLOWED_STATUSES = ['completed', 'pending', 'cancelled'];

const validateRequired = (body, fields) => {
  const missing = fields.filter(
    (f) => body[f] === undefined || body[f] === null || (typeof body[f] === 'string' && !body[f].trim())
  );
  if (missing.length > 0) {
    return `Missing required fields: ${missing.join(', ')}`;
  }
  return null;
};

const sessionOpts = (session) => (session ? { session } : {});

const findAccountForUser = async (userId, accountName, session) => {
  if (accountName && typeof accountName === 'string' && accountName.trim()) {
    return Account.findOne({ user: userId, name: accountName.trim() }, null, sessionOpts(session));
  }
  const defaultAcc = await Account.findOne({ user: userId, isDefault: true }, null, sessionOpts(session));
  if (defaultAcc) return defaultAcc;
  return Account.findOne({ user: userId }, null, sessionOpts(session));
};

const applyBalanceIncrement = async (accountId, delta, session) => {
  if (!accountId || !delta) return;
  await Account.updateOne(
    { _id: accountId },
    { $inc: { balance: delta } },
    sessionOpts(session)
  );
};

export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id }).sort({ date: -1 });
    res.json({ success: true, data: transactions });
  } catch (error) {
    return handleDbError(res, error, 'Failed to retrieve transactions');
  }
};

export const createTransaction = async (req, res) => {
  try {
    const missingError = validateRequired(req.body, REQUIRED_CREATE_FIELDS);
    if (missingError) {
      return res.status(400).json({ success: false, message: missingError });
    }

    const numAmount = Number(req.body.amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
    }

    if (!ALLOWED_TYPES.includes(req.body.type)) {
      return res.status(400).json({ success: false, message: `Type must be one of: ${ALLOWED_TYPES.join(', ')}` });
    }

    if (req.body.status !== undefined && !ALLOWED_STATUSES.includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const payload = sanitizeUpdateBody(req.body, ['_id', 'user', 'createdAt', 'updatedAt']);
    payload.amount = numAmount;
    payload.user = req.user._id;
    payload.description = String(payload.description).trim();
    payload.category = String(payload.category).trim();
    if (!payload.status) payload.status = 'completed';

    const transaction = await runWithOptionalTransaction(async (session) => {
      const targetAccount = await findAccountForUser(req.user._id, payload.account, session);

      if (payload.account && !targetAccount) {
        const userAccountsCount = await Account.countDocuments({ user: req.user._id }, sessionOpts(session));
        if (userAccountsCount > 0) {
          const err = new Error(`Account "${payload.account}" not found`);
          err.statusCode = 400;
          throw err;
        }
      }

      if (targetAccount) {
        payload.account = targetAccount.name;
      }

      const createdDocs = await Transaction.create([payload], sessionOpts(session));
      const createdTx = createdDocs[0];

      if (targetAccount) {
        const delta = computeTransactionBalanceDelta(createdTx, targetAccount.type);
        if (delta !== 0) {
          try {
            await applyBalanceIncrement(targetAccount._id, delta, session);
          } catch (accErr) {
            if (!session) {
              await Transaction.deleteOne({ _id: createdTx._id });
            }
            throw accErr;
          }
        }
      }

      return createdTx;
    });

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return handleDbError(res, error, 'Failed to create transaction');
  }
};

export const updateTransaction = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid transaction ID format' });
    }

    if (req.body.amount !== undefined) {
      const numAmount = Number(req.body.amount);
      if (!Number.isFinite(numAmount) || numAmount <= 0) {
        return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
      }
      req.body.amount = numAmount;
    }

    if (req.body.type !== undefined && !ALLOWED_TYPES.includes(req.body.type)) {
      return res.status(400).json({ success: false, message: `Type must be one of: ${ALLOWED_TYPES.join(', ')}` });
    }

    if (req.body.status !== undefined && !ALLOWED_STATUSES.includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const updateData = sanitizeUpdateBody(req.body);
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided for update' });
    }

    const updatedTransaction = await runWithOptionalTransaction(async (session) => {
      const existingTx = await Transaction.findOne(
        { _id: req.params.id, user: req.user._id },
        null,
        sessionOpts(session)
      );

      if (!existingTx) {
        const err = new Error('Transaction not found');
        err.statusCode = 404;
        throw err;
      }

      const oldSnapshot = {
        amount: existingTx.amount,
        type: existingTx.type,
        account: existingTx.account,
        status: existingTx.status || 'completed',
      };

      const oldAccount = await findAccountForUser(req.user._id, oldSnapshot.account, session);
      const nextAccountName =
        updateData.account !== undefined ? String(updateData.account).trim() : oldSnapshot.account;

      const newAccount =
        nextAccountName === oldSnapshot.account
          ? oldAccount
          : await findAccountForUser(req.user._id, nextAccountName, session);

      if (updateData.account !== undefined && !newAccount) {
        const userAccountsCount = await Account.countDocuments({ user: req.user._id }, sessionOpts(session));
        if (userAccountsCount > 0) {
          const err = new Error(`Account "${nextAccountName}" not found`);
          err.statusCode = 400;
          throw err;
        }
      }

      if (newAccount && updateData.account !== undefined) {
        updateData.account = newAccount.name;
      }

      Object.assign(existingTx, updateData);
      await existingTx.save(sessionOpts(session));

      const newSnapshot = {
        amount: existingTx.amount,
        type: existingTx.type,
        account: existingTx.account,
        status: existingTx.status || 'completed',
      };

      const oldDelta = oldAccount ? computeTransactionBalanceDelta(oldSnapshot, oldAccount.type) : 0;
      const newDelta = newAccount ? computeTransactionBalanceDelta(newSnapshot, newAccount.type) : 0;

      if (oldAccount && newAccount && String(oldAccount._id) === String(newAccount._id)) {
        const netDelta = newDelta - oldDelta;
        if (netDelta !== 0) {
          await applyBalanceIncrement(oldAccount._id, netDelta, session);
        }
      } else {
        if (oldAccount && oldDelta !== 0) {
          await applyBalanceIncrement(oldAccount._id, -oldDelta, session);
        }
        if (newAccount && newDelta !== 0) {
          await applyBalanceIncrement(newAccount._id, newDelta, session);
        }
      }

      return existingTx;
    });

    res.json({ success: true, data: updatedTransaction });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return handleDbError(res, error, 'Failed to update transaction');
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid transaction ID format' });
    }

    await runWithOptionalTransaction(async (session) => {
      const deletedTx = await Transaction.findOneAndDelete(
        { _id: req.params.id, user: req.user._id },
        sessionOpts(session)
      );

      if (!deletedTx) {
        const err = new Error('Transaction not found');
        err.statusCode = 404;
        throw err;
      }

      const accountDoc = await Account.findOne(
        { user: req.user._id, name: deletedTx.account },
        null,
        sessionOpts(session)
      );

      if (accountDoc) {
        const appliedDelta = computeTransactionBalanceDelta(deletedTx, accountDoc.type);
        if (appliedDelta !== 0) {
          await applyBalanceIncrement(accountDoc._id, -appliedDelta, session);
        }
      }
    });

    res.json({ success: true, message: 'Transaction deleted' });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return handleDbError(res, error, 'Failed to delete transaction');
  }
};
