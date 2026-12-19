import React from 'react';
import type { FC } from 'react';
import {
  Repeat,
  Plus,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
} from 'lucide-react';

import { useData } from '../context/DataContext';
import { INITIAL_CATEGORIES, INITIAL_ACCOUNTS } from '../data/mockData';
import type { RecurringTransaction } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useState, useEffect } from 'react';

export const RecurringPage: FC = () => {
const { recurring, addRecurring, categories, accounts } = useData();
const availableCategories = categories.length > 0 ? categories : INITIAL_CATEGORIES;
const availableAccounts = accounts.length > 0 ? accounts : INITIAL_ACCOUNTS;

const [showModal, setShowModal] = useState(false);

const [title, setTitle] = useState('');
const [amount, setAmount] = useState('');
const [category, setCategory] = useState(
  availableCategories[0]?.name || 'Other'
);
const [frequency, setFrequency] = useState<
  'weekly' | 'monthly' | 'yearly'
>('monthly');
const [nextDate, setNextDate] = useState('');

useEffect(() => {
  if (availableCategories.length > 0 && !availableCategories.some(c => c.name === category)) {
    setCategory(availableCategories[0].name);
  }
}, [availableCategories, category]);


  // --------------------------------------------------
  // DUE DATE STATUS
  // --------------------------------------------------

  const getDueStatus = (nextDate: string | Date) => {
    const today = new Date();
    const dueDate = new Date(nextDate);

    // Remove time portion so we compare calendar days
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    const difference =
      dueDate.getTime() - today.getTime();

    const daysUntilDue = Math.ceil(
      difference / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDue < 0) {
      return {
        label: 'Overdue',
        className: 'badge badge-danger',
        icon: <AlertTriangle size={12} />,
        text: `Overdue by ${Math.abs(daysUntilDue)} ${
          Math.abs(daysUntilDue) === 1 ? 'day' : 'days'
        }`,
        textClass: 'text-danger',
      };
    }

    if (daysUntilDue <= 2) {
      return {
        label: 'Due Soon',
        className: 'badge badge-danger',
        icon: <AlertTriangle size={12} />,
        text:
          daysUntilDue === 0
            ? 'Due today'
            : `Due in ${daysUntilDue} ${
                daysUntilDue === 1 ? 'day' : 'days'
              }`,
        textClass: 'text-danger',
      };
    }

    if (daysUntilDue <= 7) {
      return {
        label: 'Upcoming',
        className: 'badge badge-warning',
        icon: <Clock size={12} />,
        text: `Due in ${daysUntilDue} days`,
        textClass: 'text-warning',
      };
    }

    return {
      label: 'Scheduled',
      className: 'badge badge-success',
      icon: <CheckCircle2 size={12} />,
      text: `Due in ${daysUntilDue} days`,
      textClass: 'text-success-dark',
    };
  };

  // --------------------------------------------------
  // SUMMARY
  // --------------------------------------------------

  const totalRecurring = recurring.length;

  const totalAmount = recurring.reduce(
    (total, rec) => total + rec.amount,
    0
  );

  const dueSoonCount = recurring.filter((rec) => {
    const today = new Date();
    const dueDate = new Date(rec.nextDate);

    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    const days =
      (dueDate.getTime() - today.getTime()) /
      (1000 * 60 * 60 * 24);

    return days >= 0 && days <= 7;
  }).length;

  const overdueCount = recurring.filter((rec) => {
    const today = new Date();
    const dueDate = new Date(rec.nextDate);

    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
  }).length;

 const handleAddRecurring = (e: React.FormEvent) => {
  e.preventDefault();

  const numericAmount = Number(amount);

  if (!title.trim()) return;
  if (!numericAmount || numericAmount <= 0) return;
  if (!nextDate) return;

  const defaultAccount = availableAccounts[0]?.name || 'HDFC Salary Account';

  addRecurring({
    title: title.trim(),
    amount: numericAmount,
    type: 'expense',
    category,
    frequency,
    nextDate,
    paymentMethod: 'Auto Pay',
    account: defaultAccount,
    status: 'active',
  });

  setTitle('');
  setAmount('');
  setCategory(availableCategories[0]?.name || 'Other');
  setFrequency('monthly');
  setNextDate('');

  setShowModal(false);
};

  return (
    <div className="space-y-6">

      {/* ==================================================
          HEADER
      ================================================== */}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
            Scheduled Money
          </p>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            Recurring Payments
          </h1>

          <p className="text-sm text-muted mt-1">
            Keep track of bills, subscriptions, rent, and other
            payments that repeat regularly.
          </p>
        </div>

        <button
  onClick={() => setShowModal(true)}
  className="btn-primary py-2.5 px-4 text-xs sm:text-sm flex items-center gap-2 self-start sm:self-auto"
>
  <Plus size={16} />
  Add Recurring Payment
</button>

      </div>


      {/* ==================================================
          SUMMARY
      ================================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {/* Total */}

        <div className="card p-5">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Repeat
                size={19}
                className="text-primary"
              />
            </div>

            <div>
              <p className="text-xs text-muted font-semibold">
                Recurring Payments
              </p>

              <p className="text-xl font-extrabold text-text">
                {totalRecurring}
              </p>
            </div>

          </div>

        </div>


        {/* Total amount */}

        <div className="card p-5">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Calendar
                size={19}
                className="text-primary"
              />
            </div>

            <div>
              <p className="text-xs text-muted font-semibold">
                Scheduled Amount
              </p>

              <p className="text-xl font-extrabold text-text">
                {formatCurrency(totalAmount)}
              </p>
            </div>

          </div>

        </div>


        {/* Due soon */}

        <div
          className={`card p-5 ${
            dueSoonCount > 0 || overdueCount > 0
              ? 'border-danger/20 bg-danger/5'
              : ''
          }`}
        >

          <div className="flex items-center gap-3">

            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                dueSoonCount > 0 || overdueCount > 0
                  ? 'bg-danger/10'
                  : 'bg-success/10'
              }`}
            >
              {dueSoonCount > 0 || overdueCount > 0 ? (
                <AlertTriangle
                  size={19}
                  className="text-danger"
                />
              ) : (
                <CheckCircle2
                  size={19}
                  className="text-success-dark"
                />
              )}
            </div>

            <div>
              <p className="text-xs text-muted font-semibold">
                Attention Needed
              </p>

              <p
                className={`text-xl font-extrabold ${
                  dueSoonCount > 0 || overdueCount > 0
                    ? 'text-danger'
                    : 'text-success-dark'
                }`}
              >
                {overdueCount + dueSoonCount}
              </p>
            </div>

          </div>

        </div>

      </div>


      {/* ==================================================
          RECURRING LIST
      ================================================== */}

      {recurring.length === 0 ? (

        <div className="card p-10 text-center">

          <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Repeat
              size={22}
              className="text-primary"
            />
          </div>

          <h3 className="font-extrabold text-text">
            No recurring payments
          </h3>

          <p className="text-sm text-muted mt-1 max-w-sm mx-auto">
            Add your regular bills and subscriptions so you
            never lose track of an upcoming payment.
          </p>

          <button
            onClick={() => setShowModal(true)}
            className="btn-primary mt-5 px-4 py-2 text-xs"
          >
            Add Recurring Payment
          </button>

        </div>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

          {recurring.map((rec: RecurringTransaction) => {

            const status = getDueStatus(rec.nextDate);

            return (

              <div
                key={rec._id}
                className={`card p-6 flex flex-col justify-between transition-all hover:shadow-card-hover ${
                  status.label === 'Overdue' ||
                  status.label === 'Due Soon'
                    ? 'border-danger/20'
                    : ''
                }`}
              >

                {/* -----------------------------------------
                    TOP
                ----------------------------------------- */}

                <div>

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">

                      <h3 className="font-extrabold text-base text-text truncate">
                        {rec.title}
                      </h3>

                      <span className="text-xs text-muted font-medium capitalize mt-1 block">
                        {rec.category} • {rec.frequency}
                      </span>

                    </div>

                    <span
                      className={`${status.className} flex items-center gap-1 shrink-0`}
                    >
                      {status.icon}
                      {status.label}
                    </span>

                  </div>


                  {/* -----------------------------------------
                      AMOUNT
                  ----------------------------------------- */}

                  <div className="my-5">

                    <p className="text-2xl font-extrabold text-text tracking-tight">
                      {formatCurrency(rec.amount)}
                    </p>

                    <p className="text-xs text-muted mt-1">
                      per {rec.frequency}
                    </p>

                  </div>


                  {/* -----------------------------------------
                      NEXT DUE
                  ----------------------------------------- */}

                  <div
                    className={`rounded-xl p-3 ${
                      status.label === 'Overdue' ||
                      status.label === 'Due Soon'
                        ? 'bg-danger/5'
                        : 'bg-bg'
                    }`}
                  >

                    <div className="flex items-center justify-between">

                      <div className="flex items-center gap-2">

                        <Calendar
                          size={15}
                          className={
                            status.label === 'Overdue' ||
                            status.label === 'Due Soon'
                              ? 'text-danger'
                              : 'text-primary'
                          }
                        />

                        <span className="text-xs font-semibold text-muted">
                          Next payment
                        </span>

                      </div>

                      <span className="text-xs font-bold text-text">
                        {formatDate(rec.nextDate)}
                      </span>

                    </div>

                    <p
                      className={`text-xs font-bold mt-2 ${status.textClass}`}
                    >
                      {status.text}
                    </p>

                  </div>

                </div>

              </div>

            );
          })}

        </div>

      )}

      {showModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div
      className="fixed inset-0 bg-text/40 backdrop-blur-xs"
      onClick={() => setShowModal(false)}
    />

    <div className="card relative w-full max-w-md p-5 sm:p-6 max-h-[90vh] overflow-y-auto z-10">
      
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Scheduled Payment
          </p>

          <h3 className="text-lg font-extrabold text-text mt-1">
            Add Recurring Payment
          </h3>

          <p className="text-xs text-muted mt-1">
            Track a bill, subscription, rent, or other repeating payment.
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

      <form onSubmit={handleAddRecurring} className="space-y-4">

        {/* Title */}

        <div>
          <label className="text-xs font-semibold text-text block mb-1.5">
            Payment Name
          </label>

          <input
            type="text"
            placeholder="e.g. Netflix, Rent, Electricity"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
            required
          />
        </div>


        {/* Amount */}

        <div>
          <label className="text-xs font-semibold text-text block mb-1.5">
            Amount (₹)
          </label>

          <input
            type="number"
            min="1"
            placeholder="e.g. 999"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none font-bold focus:border-primary"
            required
          />
        </div>


        {/* Category + Frequency */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

          <div>
            <label className="text-xs font-semibold text-text block mb-1.5">
              Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary"
            >
              {availableCategories.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-text block mb-1.5">
              Frequency
            </label>

            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as 'weekly' | 'monthly' | 'yearly')}
              className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary"
            >
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>

        </div>


        {/* Due Date */}

        <div>
          <label className="text-xs font-semibold text-text block mb-1.5">
            Next Due Date
          </label>

          <input
            type="date"
            value={nextDate}
            onChange={(e) => setNextDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
            required
          />
        </div>


        {/* Payment Method */}

        {/* <div>
          <label className="text-xs font-semibold text-text block mb-1.5">
            Payment Method
          </label>

          <select
            className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary"
          >
            <option>UPI</option>
            <option>Credit Card</option>
            <option>Debit Card</option>
            <option>Bank Transfer</option>
            <option>Cash</option>
            <option>Other</option>
          </select>
        </div> */}


        {/* Auto Pay */}

        {/* <label className="flex items-center justify-between gap-4 p-3 rounded-xl border border-border bg-bg cursor-pointer">

          <div>
            <p className="text-xs font-bold text-text">
              Auto-pay enabled
            </p>

            <p className="text-[11px] text-muted mt-0.5">
              Payment is automatically charged on the due date.
            </p>
          </div>

          <input
            type="checkbox"
            className="w-4 h-4 accent-primary"
          />

        </label> */}


        {/* Buttons */}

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
            Add Payment
          </button>

        </div>

      </form>
    </div>
  </div>
)}
    </div>
  );
};