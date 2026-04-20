import React from 'react';

const Card = ({ children, title, subtitle, footer, className = '', noPadding = false }) => {
  return (
    <div className={`card ${className}`}>
      {(title || subtitle) && (
        <div className="px-6 py-4 border-b border-border">
          {title && <h3 className="text-lg font-semibold text-text-primary">{title}</h3>}
          {subtitle && <p className="text-sm text-text-secondary mt-1">{subtitle}</p>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-6'}>
        {children}
      </div>
      {footer && (
        <div className="px-6 py-4 bg-bg-secondary border-t border-border rounded-b-md">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
