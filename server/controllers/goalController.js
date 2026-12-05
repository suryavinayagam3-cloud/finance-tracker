import Goal from '../models/Goal.js';

export const createGoal = async (req, res, next) => {
  try {
    const { title, targetAmount, currentAmount = 0, targetDate, description = '' } = req.body;

    if (!title || !targetAmount || !targetDate) {
      return res.status(400).json({ message: 'Title, target amount, and target date are required' });
    }

    if (Number(targetAmount) <= 0) {
      return res.status(400).json({ message: 'Target amount must be positive' });
    }

    if (Number(currentAmount) < 0) {
      return res.status(400).json({ message: 'Current saved amount cannot be negative' });
    }

    const goal = await Goal.create({
      user: req.user._id,
      title: title.trim(),
      targetAmount: Number(targetAmount),
      currentAmount: Number(currentAmount),
      targetDate,
      description: description.trim(),
    });

    res.status(201).json(goal);
  } catch (error) {
    next(error);
  }
};

export const getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({ targetDate: 1, createdAt: -1 });

    const enrichedGoals = goals.map((goal) => {
      const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
      const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);

      return {
        ...goal.toObject(),
        progress,
        remainingAmount,
      };
    });

    res.json(enrichedGoals);
  } catch (error) {
    next(error);
  }
};

export const updateGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findById(req.params.id);

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    if (goal.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this goal' });
    }

    const { title, targetAmount, currentAmount, targetDate, description } = req.body;

    if (title !== undefined) goal.title = title.trim();
    if (targetAmount !== undefined) {
      if (Number(targetAmount) <= 0) {
        return res.status(400).json({ message: 'Target amount must be positive' });
      }
      goal.targetAmount = Number(targetAmount);
    }
    if (currentAmount !== undefined) {
      if (Number(currentAmount) < 0) {
        return res.status(400).json({ message: 'Current saved amount cannot be negative' });
      }
      goal.currentAmount = Number(currentAmount);
    }
    if (targetDate !== undefined) goal.targetDate = targetDate;
    if (description !== undefined) goal.description = description.trim();

    const updated = await goal.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findById(req.params.id);

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    if (goal.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this goal' });
    }

    await goal.deleteOne();
    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    next(error);
  }
};
