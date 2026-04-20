import React from 'react';

export const Input = ({ label, error, className = '', ...props }) => (
  <div className="w-full">
    {label && (
      <label className="block text-sm font-medium text-text-primary mb-1.5">
        {label}
      </label>
    )}
    <input
      className={`input-field ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''} ${className}`}
      {...props}
    />
    {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
  </div>
);

export const Select = ({ label, error, options = [], className = '', ...props }) => (
  <div className="w-full">
    {label && (
      <label className="block text-sm font-medium text-text-primary mb-1.5">
        {label}
      </label>
    )}
    <div className="relative">
      <select
        className={`input-field appearance-none pr-10 cursor-pointer ${error ? 'border-red-500 focus:border-red-500' : ''} ${className}`}
        {...props}
      >
        {props.placeholder && <option value="" disabled selected hidden>{props.placeholder}</option>}
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-text-muted">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
    {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
  </div>
);

export const Textarea = ({ label, error, className = '', ...props }) => (
  <div className="w-full">
    {label && (
      <label className="block text-sm font-medium text-text-primary mb-1.5">
        {label}
      </label>
    )}
    <textarea
      className={`input-field min-h-[100px] resize-y ${error ? 'border-red-500 focus:border-red-500' : ''} ${className}`}
      {...props}
    />
    {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
  </div>
);
