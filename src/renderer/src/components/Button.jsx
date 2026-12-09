import React from 'react';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  style = {}, 
  ...props 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return styles.secondary;
      case 'danger':
        return styles.danger;
      case 'ghost':
        return styles.ghost;
      case 'icon':
        return styles.icon;
      case 'primary':
      default:
        return styles.primary;
    }
  };

  const getSizeStyles = () => {
    if (variant === 'icon') return { padding: '8px', borderRadius: '50%' };
    switch (size) {
      case 'sm':
        return { padding: '6px 12px', fontSize: '0.85rem' };
      case 'lg':
        return { padding: '12px 24px', fontSize: '1.1rem' };
      case 'md':
      default:
        return { padding: '8px 16px', fontSize: '0.95rem' };
    }
  };

  const combinedStyles = {
    ...styles.base,
    ...getVariantStyles(),
    ...getSizeStyles(),
    ...style,
  };

  return (
    <button 
      className={`btn btn-${variant} btn-${size} ${className}`} 
      style={combinedStyles} 
      {...props}
    >
      {children}
    </button>
  );
};

const styles = {
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    outline: 'none',
  },
  primary: {
    backgroundColor: 'var(--accent-primary)',
    color: '#fff',
    boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.39)',
  },
  secondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-color)',
    backdropFilter: 'blur(8px)',
  },
  danger: {
    backgroundColor: 'var(--danger)',
    color: '#fff',
    boxShadow: '0 4px 14px 0 rgba(239, 68, 68, 0.39)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--text-secondary)',
  },
  icon: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }
};

export default Button;
