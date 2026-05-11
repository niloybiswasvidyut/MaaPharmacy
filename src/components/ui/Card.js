export function Card({ children, className = '', title }) {
  return (
    <div className={`glass-panel ${className}`} style={{ padding: '24px' }}>
      {title && <h3 style={{ marginBottom: '16px', color: 'var(--text-main)' }}>{title}</h3>}
      {children}
    </div>
  );
}
