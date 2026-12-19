import React, { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import {
  Plus,
  Wallet,
  TrendingDown,
  PiggyBank,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react';

import { useData } from '../context/DataContext';
import { INITIAL_CATEGORIES } from '../data/mockData';
import { formatCurrency } from '../utils/formatters';

export const BudgetsPage: FC = () => {
  const { budgets, categories, addBudget, transactions } = useData();
  const availableCategories = categories.length > 0 ? categories : INITIAL_CATEGORIES;

  const [showModal, setShowModal] = useState(false);
  const [category, setCategory] = useState(
    availableCategories[0]?.name || 'Food & Dining'
  );
  const [limit, setLimit] = useState('');

  useEffect(() => {
    if (availableCategories.length > 0 && !availableCategories.some(c => c.name === category)) {
      setCategory(availableCategories[0].name);
    }
  }, [availableCategories, category]);

  // --------------------------------------------------
  // ADD BUDGET
  // --------------------------------------------------

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();

    const budgetAmount = Number(limit);

    if (!limit || Number.isNaN(budgetAmount) || budgetAmount <= 0) {
      return;
    }

    addBudget({
      category,
      limit: budgetAmount,
      period: 'monthly',
    });

    setLimit('');
    setShowModal(false);
  };

  // --------------------------------------------------
  // FINANCIAL CALCULATIONS
  // --------------------------------------------------

  const totalBudget = budgets.reduce(
    (total, budget) => total + budget.limit,
    0
  );

  const totalSpent = transactions
    .filter((t) => t.type === 'expense')
    .reduce((total, t) => total + t.amount, 0);

  const totalRemaining = totalBudget - totalSpent;

  const overallPercentage =
    totalBudget > 0
      ? Math.round((totalSpent / totalBudget) * 100)
      : totalSpent > 0
      ? 100
      : 0;

  const isOverallExceeded = totalSpent > totalBudget;

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="space-y-6">
      {/* ==================================================
          MAIN MONTHLY OVERVIEW
      ================================================== */}

      <div className="card p-6 overflow-hidden relative">

        {/* Decorative background */}
        <div className="absolute -right-16 -top-16 w-40 h-40 rounded-full bg-primary/5" />
        <div className="absolute -right-8 -bottom-20 w-32 h-32 rounded-full bg-primary/5" />

        <div className="relative">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted">
                This Month
              </p>

              <h2 className="text-lg font-extrabold text-text">
                Budget Overview
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="btn-primary py-2.5 px-4 text-xs sm:text-sm flex items-center gap-2 self-start sm:self-auto shrink-0"
            >
              <Plus size={16} />
              Create Budget
            </button>
          </div>


          {/* Three financial values */}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            {/* Budget */}

            <div className="rounded-2xl bg-bg border border-border p-4">
              <div className="flex items-center gap-2 mb-2">
                <PiggyBank size={15} className="text-primary" />

                <span className="text-xs font-semibold text-muted">
                  Total Budget
                </span>
              </div>

              <p className="text-2xl font-extrabold text-text">
                {formatCurrency(totalBudget)}
              </p>

              <p className="text-xs text-muted mt-1">
                Amount you planned to spend
              </p>
            </div>


            {/* Spent */}

            <div className="rounded-2xl bg-bg border border-border p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown size={15} className="text-primary" />

                <span className="text-xs font-semibold text-muted">
                  Already Spent
                </span>
              </div>

              <p className="text-2xl font-extrabold text-text">
                {formatCurrency(totalSpent)}
              </p>

              <p className="text-xs text-muted mt-1">
                Based on your recorded expenses
              </p>
            </div>


            {/* Remaining */}

            <div
              className={`rounded-2xl p-4 border ${isOverallExceeded
                ? 'bg-danger/5 border-danger/20'
                : 'bg-success/5 border-success/20'
                }`}
            >
              <div className="flex items-center gap-2 mb-2">
                {isOverallExceeded ? (
                  <AlertTriangle size={15} className="text-danger" />
                ) : (
                  <CheckCircle2 size={15} className="text-success-dark" />
                )}

                <span className="text-xs font-semibold text-muted">
                  {isOverallExceeded ? 'Over Budget' : 'Remaining'}
                </span>
              </div>

              <p
                className={`text-2xl font-extrabold ${isOverallExceeded
                  ? 'text-danger'
                  : 'text-success-dark'
                  }`}
              >
                {formatCurrency(Math.abs(totalRemaining))}
              </p>

              <p className="text-xs text-muted mt-1">
                {isOverallExceeded
                  ? 'Amount above your planned budget'
                  : 'Available before reaching your limit'}
              </p>
            </div>

          </div>


          {/* Overall Progress */}

          <div className="mt-6">

            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm font-bold text-text">
                  Monthly spending progress
                </p>

                <p className="text-xs text-muted mt-0.5">
                  {isOverallExceeded
                    ? 'You have crossed your overall monthly budget.'
                    : `${formatCurrency(totalRemaining)} left to spend.`}
                </p>
              </div>

              <span
                className={`text-sm font-extrabold ${isOverallExceeded
                  ? 'text-danger'
                  : 'text-primary'
                  }`}
              >
                {overallPercentage}%
              </span>
            </div>

            <div className="h-3 bg-bg rounded-full overflow-hidden border border-border">
              <div
                className={`h-full rounded-full transition-all duration-700 ${isOverallExceeded
                  ? 'bg-danger'
                  : overallPercentage >= 80
                    ? 'bg-warning'
                    : 'bg-primary'
                  }`}
                style={{
                  width: `${Math.min(100, overallPercentage)}%`,
                }}
              />
            </div>

          </div>

        </div>
      </div>


      {/* ==================================================
          CATEGORY BUDGETS
      ================================================== */}

      <div>

        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-text">
              Category Budgets
            </h2>

            <p className="text-xs text-muted mt-1">
              See where your money is going and how much you have left.
            </p>
          </div>

          <span className="text-xs font-semibold text-muted">
            {budgets.length} {budgets.length === 1 ? 'category' : 'categories'}
          </span>
        </div>


        {budgets.length === 0 ? (

          /* Empty state */

          <div className="card p-10 text-center">

            <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <PiggyBank size={22} className="text-primary" />
            </div>

            <h3 className="font-extrabold text-text">
              No budgets yet
            </h3>

            <p className="text-sm text-muted mt-1 max-w-sm mx-auto">
              Create your first category budget to start tracking
              how much you plan to spend each month.
            </p>

            <button
              onClick={() => setShowModal(true)}
              className="btn-primary mt-5 px-4 py-2 text-xs"
            >
              Create Your First Budget
            </button>

          </div>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

            {budgets.map((budget) => {
              const spent = budget.spent ?? 0;

              const percentage =
                budget.limit > 0
                  ? Math.round(
                    (spent / budget.limit) * 100
                  )
                  : 0;

              const isExceeded =
                spent > budget.limit;

              const isWarning =
                percentage >= 80 && !isExceeded;

              const remaining =
                budget.limit - spent;

              return (

                <div
                  key={budget._id}
                  className="card p-6 hover:shadow-card-hover transition-all"
                >

                  {/* Category Header */}

                  <div className="flex items-start justify-between gap-3">

                    <div>
                      <p className="text-xs text-muted font-semibold uppercase tracking-wider">
                        Monthly Budget
                      </p>

                      <h3 className="font-extrabold text-lg text-text mt-1">
                        {budget.category}
                      </h3>
                    </div>

                    <span
                      className={`badge ${isExceeded
                        ? 'badge-danger'
                        : isWarning
                          ? 'badge-warning'
                          : 'badge-success'
                        }`}
                    >
                      {isExceeded
                        ? 'Exceeded'
                        : isWarning
                          ? 'Near Limit'
                          : 'On Track'}
                    </span>

                  </div>


                  {/* Spent */}

                  <div className="mt-6">

                    <p className="text-xs text-muted font-semibold">
                      Spent
                    </p>

                    <div className="flex items-end gap-2 mt-1">

                      <span className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
                        {formatCurrency(spent)}
                      </span>

                      <span className="text-xs text-muted mb-1.5">
                        of {formatCurrency(budget.limit)}
                      </span>

                    </div>

                  </div>


                  {/* Progress */}

                  <div className="mt-4">

                    <div className="flex justify-between text-xs font-semibold mb-2">

                      <span className="text-muted">
                        {percentage}% used
                      </span>

                      <span
                        className={
                          isExceeded
                            ? 'text-danger'
                            : 'text-primary'
                        }
                      >
                        {isExceeded
                          ? `${formatCurrency(Math.abs(remaining))} over`
                          : `${formatCurrency(remaining)} left`}
                      </span>

                    </div>

                    <div className="h-2.5 bg-bg rounded-full overflow-hidden border border-border/50">

                      <div
                        className={`h-full rounded-full transition-all duration-500 ${isExceeded
                          ? 'bg-danger'
                          : isWarning
                            ? 'bg-warning'
                            : 'bg-primary'
                          }`}
                        style={{
                          width: `${Math.min(100, percentage)}%`,
                        }}
                      />

                    </div>

                  </div>


                  {/* Bottom Explanation */}

                  <div className="mt-5 pt-4 border-t border-border">

                    <div className="flex justify-between items-center">

                      <span className="text-xs text-muted">
                        Monthly limit
                      </span>

                      <span className="text-xs font-bold text-text">
                        {formatCurrency(budget.limit)}
                      </span>

                    </div>

                    <div className="flex justify-between items-center mt-2">

                      <span className="text-xs text-muted">
                        {isExceeded ? 'Amount exceeded' : 'Available to spend'}
                      </span>

                      <span
                        className={`text-sm font-extrabold ${isExceeded
                          ? 'text-danger'
                          : 'text-success-dark'
                          }`}
                      >
                        {formatCurrency(Math.abs(remaining))}
                      </span>

                    </div>

                  </div>

                </div>

              );
            })}

          </div>

        )}

      </div>


      {/* ==================================================
          CREATE BUDGET MODAL
      ================================================== */}

      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

          {/* Overlay */}

          <div
            className="fixed inset-0 bg-text/40 backdrop-blur-xs"
            onClick={() => setShowModal(false)}
          />


          {/* Modal */}

          <div className="card relative w-full max-w-md p-5 sm:p-6 max-h-[90vh] overflow-y-auto z-10">

            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Monthly Planning
                </p>

                <h3 className="text-lg font-extrabold text-text mt-1">
                  Set Category Budget
                </h3>

                <p className="text-xs text-muted mt-1">
                  Decide how much you want to spend in this category
                  this month.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-muted hover:text-text hover:bg-bg transition shrink-0"
              >
                <X size={18} />
              </button>
            </div>


            <form
              onSubmit={handleAdd}
              className="space-y-4"
            >

              {/* Category */}

              <div>

                <label className="text-xs font-semibold text-text block mb-1.5">
                  Category
                </label>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary"
                >

                  {availableCategories.map((item) => (
                    <option
                      key={item._id}
                      value={item.name}
                    >
                      {item.name}
                    </option>
                  ))}

                </select>

              </div>


              {/* Budget */}

              <div>

                <label className="text-xs font-semibold text-text block mb-1.5">
                  Monthly Budget (₹)
                </label>

                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 10000"
                  value={limit}
                  onChange={(e) =>
                    setLimit(e.target.value)
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none font-bold focus:border-primary"
                  required
                />

                <p className="text-[11px] text-muted mt-1.5">
                  This is your planned spending limit.
                  Your actual expenses will be tracked separately.
                </p>

              </div>


              {/* Actions */}

              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border text-xs font-semibold text-muted hover:bg-bg transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn-primary flex-1 justify-center py-2.5 text-xs"
                >
                  Save Budget
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
};