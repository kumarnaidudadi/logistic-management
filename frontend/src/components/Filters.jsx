import { Search } from 'lucide-react';

// Reusable search input
export const SearchInput = ({ value, onChange, placeholder = 'Search...' }) => (
  <div className="relative flex-1 min-w-40">
    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm
                 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
    />
  </div>
);

// Reusable select filter
export const SelectFilter = ({ value, onChange, options, placeholder = 'All' }) => (
  <select
    value={value}
    onChange={e => onChange(e.target.value)}
    className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm text-slate-300
               focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
  >
    <option value="">{placeholder}</option>
    {options.map(o =>
      typeof o === 'string'
        ? <option key={o} value={o}>{o}</option>
        : <option key={o.value} value={o.value}>{o.label}</option>
    )}
  </select>
);

// Reusable date input
export const DateInput = ({ value, onChange, label }) => (
  <div className="flex items-center gap-1.5">
    {label && <span className="text-xs text-slate-500 whitespace-nowrap">{label}</span>}
    <input
      type="date"
      value={value}
      onChange={e => onChange(e.target.value)}
      className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm text-slate-300
                 focus:outline-none focus:border-blue-500 transition-colors"
    />
  </div>
);

// Clear all filters button — only renders if any filter is active
export const ClearFilters = ({ filters, onClear }) => {
  const hasAny = Object.values(filters).some(v => v !== '' && v !== null && v !== undefined);
  if (!hasAny) return null;
  return (
    <button
      onClick={onClear}
      className="px-3 py-2 text-xs text-slate-400 hover:text-red-400 border border-slate-800
                 hover:border-red-800/50 rounded-lg transition-colors whitespace-nowrap"
    >
      Clear filters
    </button>
  );
};

// Filter count badge
export const FilterCount = ({ filters }) => {
  const count = Object.values(filters).filter(v => v !== '' && v !== null && v !== undefined).length;
  if (count === 0) return null;
  return (
    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white text-xs font-bold">
      {count}
    </span>
  );
};
