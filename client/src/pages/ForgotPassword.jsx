import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiMail, FiSend } from 'react-icons/fi';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await API.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset link sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page fade-in">
      <div className="auth-card">
        <h1>Forgot Password</h1>
        <p className="subtitle">
          {sent
            ? 'Check your email for the reset link'
            : "Enter your email and we'll send you a reset link"}
        </p>

        {!sent ? (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <FiMail style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                Email Address
              </label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                id="forgot-email"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              id="forgot-submit"
            >
              {loading ? 'Sending...' : (
                <>
                  <FiSend /> Send Reset Link
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="text-center" style={{ padding: '20px 0' }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📧</div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              We've sent a password reset link to <strong style={{ color: 'var(--accent-cyan)' }}>{email}</strong>
            </p>
            <button
              className="btn btn-secondary"
              onClick={() => { setSent(false); setEmail(''); }}
            >
              Try another email
            </button>
          </div>
        )}

        <p className="auth-footer">
          Remember your password?{' '}
          <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
