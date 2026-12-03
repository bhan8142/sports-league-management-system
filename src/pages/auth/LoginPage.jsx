import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { FaFutbol, FaEye, FaEyeSlash, FaEnvelope, FaLock } from 'react-icons/fa';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setLoading(true);
    setTimeout(() => {
      const result = login(form.email, form.password);
      setLoading(false);
      if (result.success) {
        toast.success('Welcome back! Logged in successfully.');
        navigate(result.role === 'admin' ? '/admin' : '/home');
      } else {
        toast.error(result.error);
        setErrors({ password: result.error });
      }
    }, 600);
  };

  const fillDemo = (role) => {
    if (role === 'admin') setForm(f => ({ ...f, email: 'admin@sports.com', password: 'admin123' }));
    else setForm(f => ({ ...f, email: 'user@sports.com', password: 'user123' }));
    setErrors({});
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--gradient-hero)', padding: '20px', position: 'relative', overflow: 'hidden'
    }}>
      {/* Background pattern */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(circle at 20% 50%, rgba(14,165,233,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(249,115,22,0.06) 0%, transparent 50%)'
      }} />

      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 2 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16, background: 'var(--gradient-blue)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, marginBottom: 16
          }}>
            <FaFutbol style={{ color: '#fff' }} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, marginBottom: 4 }}>SportsPro</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="sp-card" style={{ padding: 32 }}>
          {/* Demo credentials */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
            <button className="btn-sport btn-sport-outline" style={{ flex: 1, fontSize: 12, justifyContent: 'center' }} onClick={() => fillDemo('admin')}>
              Demo Admin
            </button>
            <button className="btn-sport btn-sport-outline" style={{ flex: 1, fontSize: 12, justifyContent: 'center' }} onClick={() => fillDemo('user')}>
              Demo User
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="sp-form-group">
              <label className="sp-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <FaEnvelope style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }} />
                <input
                  id="login-email"
                  className="sp-input"
                  type="email"
                  value={form.email}
                  onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setErrors(e2 => ({ ...e2, email: '' })); }}
                  placeholder="Enter your email"
                  style={{ paddingLeft: 42 }}
                />
              </div>
              {errors.email && <div className="sp-form-error">{errors.email}</div>}
            </div>

            <div className="sp-form-group">
              <label className="sp-label">Password</label>
              <div style={{ position: 'relative' }}>
                <FaLock style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }} />
                <input
                  id="login-password"
                  className="sp-input"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors(e2 => ({ ...e2, password: '' })); }}
                  placeholder="Enter your password"
                  style={{ paddingLeft: 42, paddingRight: 42 }}
                />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && <div className="sp-form-error">{errors.password}</div>}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)' }}>
                <input type="checkbox" checked={form.remember} onChange={e => setForm(f => ({ ...f, remember: e.target.checked }))} />
                Remember me
              </label>
              <button type="button" style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', fontSize: 13, cursor: 'pointer' }}>
                Forgot Password?
              </button>
            </div>

            <button
              id="login-submit"
              type="submit"
              className="btn-sport btn-sport-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px 20px', fontSize: 15 }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>Register now</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
