import React from 'react';

const Input = React.forwardRef(({ 
  label, 
  error, 
  icon, 
  fullWidth = true, 
  className = '', 
  style = {},
  containerStyle = {},
  ...props 
}, ref) => {
  
  return (
    <div style={{ ...styles.container, width: fullWidth ? '100%' : 'auto', ...containerStyle }}>
      {label && <label style={styles.label}>{label}</label>}
      <div style={styles.inputWrapper}>
        {icon && <span style={styles.icon}>{icon}</span>}
        <input 
          ref={ref}
          className={`glass-input ${className}`}
          style={{ 
            ...styles.input, 
            paddingLeft: icon ? '40px' : '16px',
            borderColor: error ? 'var(--danger)' : 'var(--border-color)',
            ...style 
          }}
          {...props}
        />
      </div>
      {error && <span style={styles.error}>{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';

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
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  icon: {
    position: 'absolute',
    left: '12px',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  input: {
    width: '100%',
    background: 'rgba(0, 0, 0, 0.2)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    padding: '10px 16px',
    color: 'var(--text-primary)',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'all 0.2s ease',
  },
  error: {
    color: 'var(--danger)',
    fontSize: '0.75rem',
    marginTop: '4px',
  }
};

// Add pseudo class styles to a global style or inline them by assuming a global css for focus
// For pure inline, focus requires state, but standard standard css is fine too.
export default Input;
