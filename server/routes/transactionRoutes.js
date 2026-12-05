import express from 'express';
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummary,
  getByCategory,
  getMonthlyTrends,
} from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/summary', getSummary);
router.get('/by-category', getByCategory);
router.get('/monthly-trends', getMonthlyTrends);

router.route('/').post(createTransaction).get(getTransactions);
router.route('/:id').get(getTransactionById).put(updateTransaction).delete(deleteTransaction);

export default router;
