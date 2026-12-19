import express from 'express';
import {
  getAccounts,
  getAccountById,
  createAccount,
  updateAccount,
  deleteAccount,
} from '../controllers/accountController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getAccounts).post(createAccount);
router.route('/:id').get(getAccountById).put(updateAccount).delete(deleteAccount);

export default router;
