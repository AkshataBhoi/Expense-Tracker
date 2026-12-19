import mongoose from 'mongoose';

const TRANSACTION_UNSUPPORTED_CODES = new Set([20, 263]);

const isUnsupportedTransactionError = (error) => {
  if (!error) return false;
  if (TRANSACTION_UNSUPPORTED_CODES.has(error.code)) return true;
  const msg = String(error.message || '');
  return (
    msg.includes('Transaction numbers are only allowed on a replica set member') ||
    msg.includes('does not support transactions')
  );
};

/**
 * Compute the signed balance change on an account for a given transaction.
 * Only 'completed' transactions affect account balances.
 *
 * Account type semantics:
 * - cash / bank / savings (asset accounts):
 *     income -> +amount (increases available funds)
 *     expense -> -amount (decreases available funds)
 * - credit (liability account; negative balance represents outstanding dues):
 *     expense -> -amount (increases outstanding liability)
 *     income (repayment/refund) -> +amount (reduces outstanding liability)
 */
export const computeTransactionBalanceDelta = (tx, accountType) => {
  if (!tx) return 0;
  const status = tx.status || 'completed';
  if (status !== 'completed') return 0;

  const amount = Number(tx.amount);
  if (!Number.isFinite(amount) || amount <= 0) return 0;

  switch (accountType) {
    case 'credit':
      return tx.type === 'income' ? amount : -amount;
    case 'cash':
    case 'bank':
    case 'savings':
    default:
      return tx.type === 'income' ? amount : -amount;
  }
};

/**
 * Execute a unit of work inside a MongoDB transaction when supported (Atlas / replica set),
 * falling back to non-transactional atomic operations on standalone MongoDB instances.
 */
export const runWithOptionalTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (error) {
    if (isUnsupportedTransactionError(error)) {
      return await work(null);
    }
    throw error;
  } finally {
    await session.endSession();
  }
};
