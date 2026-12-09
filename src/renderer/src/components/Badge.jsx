import React from 'react';

const Badge = ({ children, variant = 'primary', style }) => {
  return (
    <span className={`badge badge-${variant}`} style={style}>
      {children}
    </span>
  );
};

export default Badge;
