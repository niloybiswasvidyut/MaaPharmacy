export function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      {label && <label className="label">{label}</label>}
      <input className="input-field" {...props} />
    </div>
  );
}
