import express from 'express';
import {
  getRecurring,
  getRecurringById,
  createRecurring,
  updateRecurring,
  deleteRecurring,
} from '../controllers/recurringController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getRecurring).post(createRecurring);
router.route('/:id').get(getRecurringById).put(updateRecurring).delete(deleteRecurring);

export default router;
