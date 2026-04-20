import React from 'react';
import { Search, ChevronDown, X } from 'lucide-react';

const FilterBar = ({ 
  search, 
  onSearch, 
  searchPlaceholder = 'Search...', 
  filters = [], 
  onFilter, 
  onClear,
  className = ''
}) => {
  const hasActiveFilters = search || filters.some(f => f.value);

  return (
    <div className={`flex flex-col md:flex-row items-center gap-4 bg-white p-4 rounded-xl border border-border shadow-sm ${className}`}>
      {/* Search Input */}
      <div className="relative flex-1 w-full">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input 
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-10 pr-4 py-2 bg-bg-secondary border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20 transition-all"
        />
      </div>

      {/* Select Filters */}
      <div className="flex items-center gap-3 w-full md:w-auto">
        {filters.map((f) => (
          <div key={f.key} className="relative min-w-[140px] flex-1 md:flex-none">
            <select
              value={f.value}
              onChange={(e) => onFilter(f.key, e.target.value)}
              className="w-full appearance-none pl-3 pr-10 py-2 bg-white border border-border rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer"
            >
              <option value="">{f.label}</option>
              {f.options.map((opt) => {
                const val = typeof opt === 'string' ? opt : opt.value;
                const lbl = typeof opt === 'string' ? opt : opt.label;
                return <option key={val} value={val}>{lbl}</option>;
              })}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
          </div>
        ))}

        {/* Clear Button */}
        {hasActiveFilters && (
          <button 
            onClick={onClear}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-all"
          >
            <X size={16} />
            <span className="hidden lg:inline">Clear</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
