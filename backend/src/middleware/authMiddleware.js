import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User } from '../models/User.js';

export const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

export const sanitizeUpdateBody = (body, protectedFields = ['_id', 'user', 'createdAt', 'updatedAt']) => {
  const sanitized = {};
  for (const key of Object.keys(body)) {
    if (!protectedFields.includes(key)) {
      sanitized[key] = body[key];
    }
  }
  return sanitized;
};

export const handleDbError = (res, error, fallbackMessage = 'Server error') => {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map(e => e.message);
    return res.status(400).json({ 
      success: false,
      message: messages.join(', '),
    });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${error.path || 'identifier'} format`,
    });
  }
  if (error.code === 11000) {
    const dupField = Object.keys(error.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate ${dupField} value. A record with this ${dupField} already exists.`,
    });
  }
  return res.status(500).json({
    success: false,
    message: error.message || fallbackMessage,
  });
};

export const protect = async (req, res, next) => {
  let token;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer')) {
    try {
      token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (!decoded || !decoded.id) {
        return res.status(401).json({ success: false, message: 'Not authorized, invalid token payload' });
      }

      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User associated with token no longer exists',
        });
      }

      return next();

      req.user = user;
      return next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Session expired, please sign in again' });
      }
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
      }
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
};
