import { useState } from 'react';
import { Link } from '@inertiajs/react';

/** Shared form for login and registration. */
export default function AuthForm({ title, fields, submitLabel, onSubmit, footer }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ''])));
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setFieldErrors({});
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.data?.errors || {});
      setBusy(false);
    }
  };

  return (
    <div className="panel narrow">
      <h1>{title}</h1>
      <form onSubmit={handle} noValidate>
        {fields.map((f) => (
          <label key={f.name}>
            {f.label}
            <input
              type={f.type} autoComplete={f.autoComplete} required
              value={values[f.name]}
              onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
            />
            {fieldErrors[f.name] && <span className="field-error">{[].concat(fieldErrors[f.name]).join(' ')}</span>}
          </label>
        ))}
        {error && !Object.keys(fieldErrors).length && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? 'Please wait…' : submitLabel}</button>
      </form>
      <p className="muted">{footer.text} <Link href={footer.to}>{footer.link}</Link></p>
    </div>
  );
}
