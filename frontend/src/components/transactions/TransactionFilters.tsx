import React from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useData } from '../../context/DataContext';

interface TransactionFiltersProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  typeFilter: 'all' | 'income' | 'expense';
  setTypeFilter: (t: 'all' | 'income' | 'expense') => void;
  categoryFilter: string;
  setCategoryFilter: (c: string) => void;
  onReset: () => void;
}

export const TransactionFilters: React.FC<TransactionFiltersProps> = ({
  searchQuery,
  setSearchQuery,
  typeFilter,
  setTypeFilter,
  categoryFilter,
  setCategoryFilter,
  onReset,
}) => {
  const { categories } = useData();

  return (
    <div className="card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
      {/* Search Input */}
      <div className="relative w-full md:w-72">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="text"
          placeholder="Filter by description or merchant..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-border bg-bg text-text focus:bg-white focus:border-primary outline-none transition-all"
        />
      </div>

      {/* Filter Dropdowns & Type Pills */}
      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto md:justify-end">
        {/* Type Selector */}
        <div className="flex items-center bg-bg p-1 rounded-xl border border-border text-xs">
          {(['all', 'income', 'expense'] as const).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 font-semibold rounded-lg capitalize transition-all ${
                typeFilter === t
                  ? 'bg-white text-primary shadow-xs border border-border/40'
                  : 'text-muted hover:text-text'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Category Dropdown */}
        <div className="flex items-center gap-1.5 bg-bg px-3 py-2 rounded-xl border border-border text-xs min-w-0 flex-1 sm:flex-initial">
          <SlidersHorizontal size={14} className="text-muted shrink-0" />
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="bg-transparent text-text font-semibold outline-none cursor-pointer w-full min-w-0"
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Reset Button */}
        {(searchQuery || typeFilter !== 'all' || categoryFilter !== 'all') && (
          <button
            type="button"
            onClick={onReset}
            title="Reset Filters"
            aria-label="Reset filters"
            className="p-2.5 rounded-xl text-muted hover:text-danger hover:bg-danger-light/40 border border-border transition-colors text-xs flex items-center gap-1.5"
          >
            <RotateCcw size={14} />
            <span className="hidden sm:inline font-semibold">Reset</span>
          </button>
        )}
      </div>
    </div>
  );
};
