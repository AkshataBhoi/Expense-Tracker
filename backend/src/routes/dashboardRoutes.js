import express from 'express';
import {
  getDashboardData,
  getSummary,
  getUpcomingRecurring,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getDashboardData);
router.get('/summary', getSummary);
router.get('/upcoming-recurring', getUpcomingRecurring);

export default router;
