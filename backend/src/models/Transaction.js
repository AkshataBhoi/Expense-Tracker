import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be positive'],
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Cash', 'Auto Pay'],
      default: 'UPI',
    },
    account: {
      type: String,
      default: 'HDFC Salary Account',
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    merchant: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['completed', 'pending', 'cancelled'],
      default: 'completed',
    },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, date: -1 });

export const Transaction = mongoose.model('Transaction', transactionSchema);
