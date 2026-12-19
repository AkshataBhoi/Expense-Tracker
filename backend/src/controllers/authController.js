import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Account } from '../models/Account.js';
import { handleDbError } from '../middleware/authMiddleware.js';

const generateToken = (id) => {
  const jwtSecret = process.env.JWT_SECRET;
  const jwtExpire = process.env.JWT_EXPIRE || '30d';

  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign({ id }, jwtSecret, {
    expiresIn: jwtExpire,
  });
};

const sanitizeUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar || undefined,
});

const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', type: 'expense', color: '#F59E0B', budgetLimit: 12000 },
  { name: 'Shopping', type: 'expense', color: '#EC4899', budgetLimit: 15000 },
  { name: 'Bills & Utilities', type: 'expense', color: '#EF4444', budgetLimit: 8000 },
  { name: 'Transport', type: 'expense', color: '#3B82F6', budgetLimit: 5000 },
  { name: 'Entertainment', type: 'expense', color: '#8B5CF6', budgetLimit: 4000 },
  { name: 'Healthcare', type: 'expense', color: '#10B981', budgetLimit: 6000 },
  { name: 'Education', type: 'expense', color: '#06B6D4', budgetLimit: 0 },
  { name: 'Travel', type: 'expense', color: '#14B8A6', budgetLimit: 0 },
  { name: 'Other', type: 'both', color: '#64748B', budgetLimit: 0 },
  { name: 'Salary', type: 'income', color: '#22C55E' },
  { name: 'Freelance', type: 'income', color: '#06B6D4' },
  { name: 'Investments', type: 'income', color: '#6366F1' },
  { name: 'Gifts', type: 'income', color: '#F59E0B' },
];

const DEFAULT_ACCOUNTS = [
  { name: 'HDFC Salary Account', type: 'bank', balance: 0, isDefault: true },
  { name: 'ICICI Credit Card', type: 'credit', balance: 0 },
  { name: 'Emergency Savings', type: 'savings', balance: 0 },
  { name: 'Cash Wallet', type: 'cash', balance: 0 },
];

const seedDefaultsForUser = async (userId) => {
  try {
    const categoriesWithUser = DEFAULT_CATEGORIES.map(c => ({ ...c, user: userId }));
    const accountsWithUser = DEFAULT_ACCOUNTS.map(a => ({ ...a, user: userId }));
    await Promise.all([
      Category.insertMany(categoriesWithUser, { ordered: false }),
      Account.insertMany(accountsWithUser, { ordered: false }),
    ]);
  } catch (seedError) {
    console.warn('[Auth] Non-fatal: failed to seed default categories/accounts:', seedError.message);
  }
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(409).json({ success: false, message: 'A user with this email already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    await seedDefaultsForUser(user._id);

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: sanitizeUserResponse(user),
    });
  } catch (error) {
    return handleDbError(res, error, 'Registration failed');
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: sanitizeUserResponse(user),
    });
  } catch (error) {
    return handleDbError(res, error, 'Login failed');
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({
      success: true,
      user: sanitizeUserResponse(user),
    });
  } catch (error) {
    return handleDbError(res, error, 'Failed to load profile');
  }
};
