import React from 'react';

const Select = React.forwardRef(({ 
  label, 
  options = [], 
  error, 
  fullWidth = true, 
  className = '', 
  style = {},
  containerStyle = {},
  ...props 
}, ref) => {
  
  return (
    <div style={{ ...styles.container, width: fullWidth ? '100%' : 'auto', ...containerStyle }}>
      {label && <label style={styles.label}>{label}</label>}
      <div style={styles.selectWrapper}>
        <select 
          ref={ref}
          className={`glass-select ${className}`}
          style={{ 
            ...styles.select, 
            borderColor: error ? 'var(--danger)' : 'var(--border-color)',
            ...style 
          }}
          {...props}
        >
          {options.map((opt, idx) => (
            <option key={idx} value={opt.value} style={styles.option}>
              {opt.label}
            </option>
          ))}
        </select>
        <div style={styles.arrow}>▼</div>
      </div>
      {error && <span style={styles.error}>{error}</span>}
    </div>
  );
});

Select.displayName = 'Select';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '16px',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    marginBottom: '8px',
  },
  selectWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  select: {
    width: '100%',
    appearance: 'none',
    background: 'rgba(0, 0, 0, 0.2)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    padding: '10px 36px 10px 16px',
    color: 'var(--text-primary)',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
  option: {
    background: 'var(--bg-primary)',
    color: 'var(--text-primary)',
  },
  arrow: {
    position: 'absolute',
    right: '12px',
    pointerEvents: 'none',
    color: 'var(--text-secondary)',
    fontSize: '0.8rem',
  },
  error: {
    color: 'var(--danger)',
    fontSize: '0.75rem',
    marginTop: '4px',
  }
};

export default Select;
