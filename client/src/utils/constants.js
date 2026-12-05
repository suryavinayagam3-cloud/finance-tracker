export const INCOME_CATEGORIES = [
  'Salary',
  'Business',
  'Freelancing',
  'Investment',
  'Gift',
  'Other',
];

export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transport',
  'Rent',
  'Education',
  'Healthcare',
  'Entertainment',
  'Bills',
  'Travel',
  'Other',
];

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
