import React, { useState } from "react";
import {
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Landmark,
  ChevronRight,
} from "lucide-react";
import { Transaction } from "../../types";
import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";
import { useData } from "../../context/DataContext";

interface TransactionsTableProps {
  transactions: Transaction[];
  onEditTransaction: (tx: Transaction) => void;
  limit?: number;
  showViewAll?: boolean;
  onViewAllClick?: () => void;
}

/* =========================================================
   CATEGORY COLORS
   ========================================================= */

const categoryStyles: Record<
  string,
  {
    bg: string;
    text: string;
    border: string;
    dot: string;
    iconBg: string;
    iconText: string;
  }
> = {
  "Food & Dining": {
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
    dot: "bg-orange-500",
    iconBg: "bg-orange-100",
    iconText: "text-orange-600",
  },

  Food: {
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
    dot: "bg-orange-500",
    iconBg: "bg-orange-100",
    iconText: "text-orange-600",
  },

  Salary: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    iconBg: "bg-emerald-100",
    iconText: "text-emerald-600",
  },

  Freelance: {
    bg: "bg-violet-50",
    text: "text-violet-700",
    border: "border-violet-200",
    dot: "bg-violet-500",
    iconBg: "bg-violet-100",
    iconText: "text-violet-600",
  },

  Shopping: {
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
    dot: "bg-purple-500",
    iconBg: "bg-purple-100",
    iconText: "text-purple-600",
  },

  "Bills & Utilities": {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
    iconBg: "bg-amber-100",
    iconText: "text-amber-600",
  },

  Bills: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
    iconBg: "bg-amber-100",
    iconText: "text-amber-600",
  },

  Transport: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    dot: "bg-blue-500",
    iconBg: "bg-blue-100",
    iconText: "text-blue-600",
  },

  Entertainment: {
    bg: "bg-pink-50",
    text: "text-pink-700",
    border: "border-pink-200",
    dot: "bg-pink-500",
    iconBg: "bg-pink-100",
    iconText: "text-pink-600",
  },

  Healthcare: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
    dot: "bg-rose-500",
    iconBg: "bg-rose-100",
    iconText: "text-rose-600",
  },

  Health: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
    dot: "bg-rose-500",
    iconBg: "bg-rose-100",
    iconText: "text-rose-600",
  },

  Education: {
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    border: "border-indigo-200",
    dot: "bg-indigo-500",
    iconBg: "bg-indigo-100",
    iconText: "text-indigo-600",
  },

  Travel: {
    bg: "bg-cyan-50",
    text: "text-cyan-700",
    border: "border-cyan-200",
    dot: "bg-cyan-500",
    iconBg: "bg-cyan-100",
    iconText: "text-cyan-600",
  },

  Rent: {
    bg: "bg-fuchsia-50",
    text: "text-fuchsia-700",
    border: "border-fuchsia-200",
    dot: "bg-fuchsia-500",
    iconBg: "bg-fuchsia-100",
    iconText: "text-fuchsia-600",
  },

  Subscriptions: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
    dot: "bg-rose-500",
    iconBg: "bg-rose-100",
    iconText: "text-rose-600",
  },

  Other: {
    bg: "bg-slate-50",
    text: "text-slate-600",
    border: "border-slate-200",
    dot: "bg-slate-400",
    iconBg: "bg-slate-100",
    iconText: "text-slate-500",
  },
};

/* =========================================================
   COMPONENT
   ========================================================= */

export const TransactionsTable: React.FC<
  TransactionsTableProps
> = ({
  transactions,
  onEditTransaction,
  limit,
  showViewAll = false,
  onViewAllClick,
}) => {
    const { deleteTransaction } = useData();

    const [deleteId, setDeleteId] = useState<string | null>(
      null
    );

    const displayedList = limit
      ? transactions.slice(0, limit)
      : transactions;

    const handleDelete = async (id: string) => {
      await deleteTransaction(id);
      setDeleteId(null);
    };

    const getCategoryStyle = (category: string) =>
      categoryStyles[category] ?? categoryStyles.Other;

    return (
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_6px_24px_rgba(15,23,42,0.04)]">

        {/* =====================================================
          HEADER
      ===================================================== */}

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-bold tracking-tight text-slate-950">
                Recent Transactions
              </h3>

              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                {transactions.length}
              </span>
            </div>

            <p className="mt-0.5 text-[11px] text-slate-400">
              Showing {displayedList.length} of{" "}
              {transactions.length} transactions
            </p>
          </div>

          {showViewAll && onViewAllClick && (
            <button
              onClick={onViewAllClick}
              className="group inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
            >
              View All
              <ChevronRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>
          )}
        </div>

        {/* =====================================================
          EMPTY STATE
      ===================================================== */}

        {displayedList.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">

            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <CreditCard size={21} />
            </div>

            <p className="text-sm font-bold text-slate-900">
              No transactions found
            </p>

            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Add a transaction or adjust your filters.
            </p>
          </div>
        ) : (
          <>
            {/* =================================================
              DESKTOP TABLE
          ================================================= */}

            <div className="hidden overflow-x-auto md:block">

              <table className="w-full border-collapse text-left">

                {/* HEADER */}

                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">

                    <th className="whitespace-nowrap px-5 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">
                      Date
                    </th>

                    <th className="whitespace-nowrap px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">
                      Transaction
                    </th>

                    <th className="whitespace-nowrap px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">
                      Category
                    </th>

                    <th className="whitespace-nowrap px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">
                      Payment
                    </th>

                    <th className="whitespace-nowrap px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">
                      Account
                    </th>

                    <th className="whitespace-nowrap px-4 py-2.5 text-right text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">
                      Amount
                    </th>

                    <th className="px-4 py-2.5 text-center text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">
                      Actions
                    </th>

                  </tr>
                </thead>

                {/* BODY */}

                <tbody>

                  {displayedList.map((tx) => {

                    const isIncome = tx.type === "income";

                    const categoryStyle =
                      getCategoryStyle(tx.category);

                    return (
                      <tr
                        key={tx._id}
                        className="group border-b border-slate-100 last:border-b-0 transition-colors duration-150 hover:bg-slate-50/80"
                      >

                        {/* DATE */}

                        <td className="whitespace-nowrap px-5 py-3">

                          <p className="text-[11px] font-semibold text-slate-700">
                            {formatDate(tx.date)}
                          </p>

                          <p className="mt-0.5 text-[9px] text-slate-400">
                            Transaction
                          </p>

                        </td>

                        {/* TRANSACTION */}

                        <td className="px-4 py-3">

                          <div className="flex items-center gap-2.5">

                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ${isIncome
                                  ? "bg-emerald-100 text-emerald-600 ring-emerald-200"
                                  : `${categoryStyle.iconBg} ${categoryStyle.iconText} ring-slate-200/70`
                                }`}
                            >
                              {isIncome ? (
                                <ArrowUpRight
                                  size={15}
                                  strokeWidth={2.5}
                                />
                              ) : (
                                <ArrowDownRight
                                  size={15}
                                  strokeWidth={2.5}
                                />
                              )}
                            </div>

                            <div className="min-w-0 max-w-[140px] sm:max-w-[200px]">

                              <p className="truncate text-[12px] font-bold leading-tight text-slate-900" title={tx.description}>
                                {tx.description}
                              </p>

                              {tx.merchant && (
                                <p className="mt-0.5 truncate text-[10px] text-slate-400" title={tx.merchant}>
                                  {tx.merchant}
                                </p>
                              )}

                            </div>

                          </div>

                        </td>

                        {/* CATEGORY */}

                        <td className="px-4 py-3">

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${categoryStyle.dot}`}
                            />

                            {tx.category}
                          </span>

                        </td>

                        {/* PAYMENT */}

                        <td className="px-4 py-3">

                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-600 ring-1 ring-slate-100">

                            <CreditCard
                              size={11}
                              className="text-slate-400"
                            />

                            {tx.paymentMethod}

                          </span>

                        </td>

                        {/* ACCOUNT */}

                        <td className="px-4 py-3">

                          <span className="text-[10px] font-medium text-slate-500">
                            {tx.account}
                          </span>

                        </td>

                        {/* AMOUNT */}

                        <td className="whitespace-nowrap px-4 py-3 text-right">

                          <p
                            className={`text-[12px] font-bold ${isIncome
                                ? "text-emerald-600"
                                : "text-slate-900"
                              }`}
                          >
                            {isIncome ? "+" : "-"}{" "}
                            {formatCurrency(tx.amount)}
                          </p>

                          <p
                            className={`mt-0.5 text-[9px] font-semibold ${isIncome
                                ? "text-emerald-500"
                                : "text-slate-400"
                              }`}
                          >
                            {isIncome
                              ? "Income"
                              : "Expense"}
                          </p>

                        </td>

                        {/* ACTIONS */}

                        <td className="px-4 py-3">

                          <div className="flex items-center justify-center gap-1 opacity-60 transition-opacity group-hover:opacity-100">

                            <button
                              onClick={() =>
                                onEditTransaction(tx)
                              }
                              title="Edit transaction"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Pencil size={12} />
                            </button>

                            <button
                              onClick={() =>
                                setDeleteId(tx._id)
                              }
                              title="Delete transaction"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={12} />
                            </button>

                          </div>

                        </td>

                      </tr>
                    );
                  })}

                </tbody>
              </table>
            </div>

            {/* =================================================
              MOBILE CARDS
          ================================================= */}

            <div className="divide-y divide-slate-100 md:hidden">

              {displayedList.map((tx) => {

                const isIncome = tx.type === "income";

                const categoryStyle =
                  getCategoryStyle(tx.category);

                return (
                  <div
                    key={tx._id}
                    className="p-4 transition-colors hover:bg-slate-50/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${isIncome
                              ? "bg-emerald-100 text-emerald-600 ring-emerald-200"
                              : `${categoryStyle.iconBg} ${categoryStyle.iconText} ring-slate-200/70`
                            }`}
                        >
                          {isIncome ? (
                            <ArrowUpRight size={17} strokeWidth={2.25} />
                          ) : (
                            <ArrowDownRight size={17} strokeWidth={2.25} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {tx.description}
                          </p>
                          {tx.merchant && (
                            <p className="truncate text-[11px] text-slate-400">
                              {tx.merchant}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p
                          className={`text-sm font-extrabold ${isIncome
                              ? "text-emerald-600"
                              : "text-slate-900"
                            }`}
                        >
                          {isIncome ? "+" : "-"}{" "}
                          {formatCurrency(tx.amount)}
                        </p>
                        <span
                          className={`inline-block text-[10px] font-semibold ${isIncome ? "text-emerald-600" : "text-slate-400"
                            }`}
                        >
                          {isIncome ? "Income" : "Expense"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${categoryStyle.dot}`}
                          />
                          {tx.category}
                        </span>

                        <span className="text-[11px] font-medium text-slate-500">
                          {formatDate(tx.date)}
                        </span>

                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-100">
                          <CreditCard size={10} className="text-slate-400" />
                          {tx.paymentMethod}
                        </span>

                        {tx.account && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 ring-1 ring-slate-100 truncate max-w-[140px]">
                            <Landmark size={10} className="text-slate-400 shrink-0" />
                            <span className="truncate">{tx.account}</span>
                          </span>
                        )}
                      </div>

                      <div className="relative rounded-xl p-4 pb-14">

                        {/* Card content */}

                        <div className="absolute bottom-3 left-1 flex items-center gap-1.5 ">
                          <button
                            type="button"
                            onClick={() => onEditTransaction(tx)}
                            aria-label={`Edit ${tx.description}`}
                            title="Edit transaction"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-xs transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteId(tx._id)}
                            aria-label={`Delete ${tx.description}`}
                            title="Delete transaction"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-xs transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* =====================================================
          DELETE MODAL
      ===================================================== */}

        {deleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

            <div
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
              onClick={() => setDeleteId(null)}
            />

            <div className="relative z-10 w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl">

              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                <Trash2 size={21} />
              </div>

              <h4 className="text-lg font-bold text-slate-950">
                Delete Transaction?
              </h4>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                This action cannot be undone and will
                recalculate your dashboard totals.
              </p>

              <div className="mt-5 flex gap-3">

                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  onClick={() =>
                    handleDelete(deleteId)
                  }
                  className="flex-1 rounded-xl bg-red-500 py-2.5 text-xs font-semibold text-white hover:bg-red-600"
                >
                  Delete
                </button>

              </div>

            </div>
          </div>
        )}
      </div>
    );
  };