import mongoose from 'mongoose';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';

export const createBudget = async (req, res, next) => {
  try {
    const { name, category, limitAmount, month, year } = req.body;

    if (!name || !category || !limitAmount || !month || !year) {
      return res.status(400).json({ message: 'All budget fields are required' });
    }

    if (Number(limitAmount) <= 0) {
      return res.status(400).json({ message: 'Budget limit must be positive' });
    }

    const budget = await Budget.create({
      user: req.user._id,
      name: name.trim(),
      category: category.trim(),
      limitAmount: Number(limitAmount),
      month: Number(month),
      year: Number(year),
    });

    res.status(201).json(budget);
  } catch (error) {
    next(error);
  }
};

export const getBudgets = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const budgets = await Budget.find({ user: userId }).sort({ year: -1, month: -1, createdAt: -1 });

    const enrichedBudgets = await Promise.all(
      budgets.map(async (budget) => {
        const startDate = new Date(budget.year, budget.month - 1, 1);
        const endDate = new Date(budget.year, budget.month, 0, 23, 59, 59, 999);

        const matchStage = {
          user: userId,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate },
        };

        if (budget.category !== 'All') {
          matchStage.category = budget.category;
        }

        const spentAgg = await Transaction.aggregate([
          { $match: matchStage },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);

        const spentAmount = spentAgg[0]?.total || 0;
        const remainingAmount = budget.limitAmount - spentAmount;
        const usagePercentage = Math.round((spentAmount / budget.limitAmount) * 100);

        let status = 'normal';
        if (usagePercentage >= 100) {
          status = 'exceeded';
        } else if (usagePercentage >= 80) {
          status = 'warning';
        }

        return {
          ...budget.toObject(),
          spentAmount,
          remainingAmount,
          usagePercentage,
          status,
        };
      })
    );

    res.json(enrichedBudgets);
  } catch (error) {
    next(error);
  }
};

export const updateBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    if (budget.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this budget' });
    }

    const { name, category, limitAmount, month, year } = req.body;

    if (name !== undefined) budget.name = name.trim();
    if (category !== undefined) budget.category = category.trim();
    if (limitAmount !== undefined) {
      if (Number(limitAmount) <= 0) {
        return res.status(400).json({ message: 'Budget limit must be positive' });
      }
      budget.limitAmount = Number(limitAmount);
    }
    if (month !== undefined) budget.month = Number(month);
    if (year !== undefined) budget.year = Number(year);

    const updated = await budget.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    if (budget.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this budget' });
    }

    await budget.deleteOne();
    res.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    next(error);
  }
};
