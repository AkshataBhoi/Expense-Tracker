import React, { useState } from 'react';
import type { FC, FormEvent, ChangeEvent } from 'react';
import { Target, Plus, Trophy } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Goal } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';

export const GoalsPage: FC = () => {
  const { goals, addGoal } = useData();
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('2026-12-31');

  const handleAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !targetAmount) return;
    addGoal({
      title: title.trim(),
      targetAmount: Number(targetAmount),
      currentAmount: Number(currentAmount) || 0,
      targetDate,
      category: 'Savings',
    });
    setTitle('');
    setTargetAmount('');
    setCurrentAmount('');
    setShowModal(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            Financial Goals
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Track progress towards your major financial milestones and long-term savings targets
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary py-2.5 px-4 text-xs sm:text-sm self-start sm:self-auto">
          <Plus size={16} />
          Create Goal
        </button>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {goals.map((g: Goal) => {
          const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
          const remaining = Math.max(0, g.targetAmount - g.currentAmount);

          return (
            <div key={g._id} className="card p-6 flex flex-col justify-between hover:shadow-card-hover transition-all">
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white"
                      style={{ backgroundColor: g.color || '#4F46E5' }}
                    >
                      <Trophy size={20} />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-text">{g.title}</h3>
                      <p className="text-xs text-muted">Target: {formatDate(g.targetDate)}</p>
                    </div>
                  </div>
                  <span className="badge badge-primary font-bold">{pct}%</span>
                </div>

                <div className="my-5">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-2xl font-extrabold text-text tracking-tight">
                      {formatCurrency(g.currentAmount)}
                    </span>
                    <span className="text-xs text-muted font-medium">
                      of {formatCurrency(g.targetAmount)}
                    </span>
                  </div>

                  <div className="h-3 bg-bg rounded-full overflow-hidden border border-border/50">
                    <div
                      className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-primary to-emerald-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-border flex justify-between text-xs text-muted">
                <span>Remaining: {formatCurrency(remaining)}</span>
                <button className="text-primary font-semibold hover:underline">+ Add Savings</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Goal Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-text/40 backdrop-blur-xs" onClick={() => setShowModal(false)} />
          <div className="card relative w-full max-w-md p-6 z-10">
            <h3 className="text-lg font-extrabold text-text mb-4">Create Financial Goal</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-text block mb-1">Goal Title</label>
                <input
                  type="text"
                  placeholder="e.g. Vacation, New Car"
                  value={title}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-text block mb-1">Target Amount (₹)</label>
                <input
                  type="number"
                  placeholder="100000"
                  value={targetAmount}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setTargetAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none font-bold"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-text block mb-1">Initial Saved Amount (₹)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={currentAmount}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setCurrentAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-text block mb-1">Target Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setTargetDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none"
                />
              </div>
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 rounded-xl border border-border text-xs font-semibold text-muted"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1 justify-center py-2 text-xs">
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
