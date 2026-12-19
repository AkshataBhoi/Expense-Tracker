import { Transaction, Budget, Account, AccountType, FinancialSummary, DateRange } from '../types';

export const computeAccountBalanceDelta = (
  tx: Pick<Transaction, 'amount' | 'type' | 'status'>,
  accountType: AccountType
): number => {
  const status = tx.status || 'completed';
  if (status !== 'completed') return 0;

  const amount = Number(tx.amount);
  if (!Number.isFinite(amount) || amount <= 0) return 0;

  switch (accountType) {
    case 'credit':
      return tx.type === 'income' ? amount : -amount;
    case 'cash':
    case 'bank':
    case 'savings':
    default:
      return tx.type === 'income' ? amount : -amount;
  }
};

export const filterTransactionsByDateRange = (
  transactions: Transaction[],
  range: DateRange
): Transaction[] => {
  if (range === 'ALL') return transactions;

  const now = new Date();
  const cutoff = new Date();

  switch (range) {
    case '7D':
      cutoff.setDate(now.getDate() - 7);
      break;
    case '30D':
      cutoff.setDate(now.getDate() - 30);
      break;
    case '3M':
      cutoff.setMonth(now.getMonth() - 3);
      break;
    case '6M':
      cutoff.setMonth(now.getMonth() - 6);
      break;
    case '1Y':
      cutoff.setFullYear(now.getFullYear() - 1);
      break;
  }

  return transactions.filter(t => new Date(t.date) >= cutoff);
};

export const calculateFinancialSummary = (
  transactions: Transaction[],
  budgets: Budget[] = []
): FinancialSummary => {
  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach(t => {
    if (t.type === 'income') {
      totalIncome += t.amount;
    } else {
      totalExpense += t.amount;
    }
  });

  const totalBalance = totalIncome - totalExpense;
  const totalSavings = Math.max(0, totalBalance);
  const savingsRate = totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0;

  const totalBudgetLimit = budgets.reduce((acc, b) => acc + b.limit, 0);
  const budgetRemaining = Math.max(0, totalBudgetLimit - totalExpense);

  return {
    totalBalance,
    totalIncome,
    totalExpense,
    totalSavings,
    budgetRemaining,
    incomeChangePercentage: 12.5,
    expenseChangePercentage: -8.4,
    savingsRate,
  };
};

export const calculateCategorySpending = (transactions: Transaction[]) => {
  const categoryMap: { [key: string]: number } = {};
  let totalExpense = 0;

  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
      totalExpense += t.amount;
    });

  return Object.keys(categoryMap).map(category => ({
    name: category,
    value: categoryMap[category],
    percentage: totalExpense > 0 ? Math.round((categoryMap[category] / totalExpense) * 100) : 0,
  })).sort((a, b) => b.value - a.value);
};

export const calculateMonthlyTrends = (transactions: Transaction[]) => {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const map: { [month: string]: { income: number; expense: number } } = {};

  // Initialize last 6 months
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = `${monthNames[d.getMonth()]}`;
    map[label] = { income: 0, expense: 0 };
  }

  transactions.forEach(t => {
    const d = new Date(t.date);
    const label = `${monthNames[d.getMonth()]}`;
    if (map[label]) {
      if (t.type === 'income') {
        map[label].income += t.amount;
      } else {
        map[label].expense += t.amount;
      }
    }
  });

  return Object.keys(map).map(month => ({
    month,
    income: map[month].income,
    expense: map[month].expense,
    savings: map[month].income - map[month].expense,
  }));
};

export const calculateWeeklySpending = (transactions: Transaction[]) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const map: { [day: string]: number } = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };

  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const d = new Date(t.date);
      const dayIndex = (d.getDay() + 6) % 7; // Convert Sun-Sat to Mon-Sun
      const dayName = days[dayIndex];
      if (map[dayName] !== undefined) {
        map[dayName] += t.amount;
      }
    });

  return days.map(day => ({
    day,
    amount: map[day],
  }));
};
