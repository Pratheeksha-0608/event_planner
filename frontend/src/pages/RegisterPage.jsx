import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getErrorMessage, getFieldErrors } from '../services/occasionApi';
import styles from '../styles/pages.module.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirmPassword) {
      setError('Complete all fields.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }
    setLoading(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate('/', { replace: true });
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.authPage}>
      <form className={styles.authCard} onSubmit={submit}>
        <div className={styles.authBrand}>Event Planner</div>
        <h1>Create your account</h1>
        <p className={styles.authIntro}>Start organizing events that belong only to you.</p>
        {error && <div className={styles.authError} role="alert">{error}</div>}
        <label>Name<input name="name" value={form.name} onChange={change} autoComplete="name" /></label>
        {fieldErrors.name && <small className={styles.fieldError}>{fieldErrors.name}</small>}
        <label>Email<input name="email" type="email" value={form.email} onChange={change} autoComplete="email" /></label>
        {fieldErrors.email && <small className={styles.fieldError}>{fieldErrors.email}</small>}
        <label>Password<input name="password" type="password" value={form.password} onChange={change} autoComplete="new-password" /></label>
        {fieldErrors.password && <small className={styles.fieldError}>{fieldErrors.password}</small>}
        <label>Confirm password<input name="confirmPassword" type="password" value={form.confirmPassword} onChange={change} autoComplete="new-password" /></label>
        {fieldErrors.confirmPassword && <small className={styles.fieldError}>{fieldErrors.confirmPassword}</small>}
        <button className="btn btnPrimary" type="submit" disabled={loading}>{loading ? 'Creating account...' : 'Create account'}</button>
        <p className={styles.authSwitch}>Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </main>
  );
}
