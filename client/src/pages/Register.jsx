import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiUserPlus, FiShield } from 'react-icons/fi';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
    adminSecret: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      return toast.error('Passwords do not match');
    }

    setLoading(true);

    try {
      await register(
        formData.name,
        formData.email,
        formData.password,
        formData.role,
        formData.adminSecret
      );
      toast.success('Registration successful! Please verify your email.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page fade-in">
      <div className="auth-card">
        <h1>Create Account</h1>
        <p className="subtitle">Start your learning journey today</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              <FiUser style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Full Name
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="John Doe"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              id="register-name"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <FiMail style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Email Address
            </label>
            <input
              type="email"
              className="form-input"
              placeholder="you@example.com"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              id="register-email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <FiLock style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Password
            </label>
            <input
              type="password"
              className="form-input"
              placeholder="Min. 6 characters"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              id="register-password"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <FiLock style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Confirm Password
            </label>
            <input
              type="password"
              className="form-input"
              placeholder="Re-enter password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              id="register-confirm-password"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <FiShield style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Account Type
            </label>
            <select
              className="form-select"
              name="role"
              value={formData.role}
              onChange={handleChange}
              id="register-role"
            >
              <option value="user">Student</option>
              <option value="admin">Admin / Instructor</option>
            </select>
          </div>

          {formData.role === 'admin' && (
            <div className="form-group">
              <label className="form-label">Admin Secret Key</label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter admin secret key"
                name="adminSecret"
                value={formData.adminSecret}
                onChange={handleChange}
                required
                id="register-admin-secret"
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
            id="register-submit"
          >
            {loading ? 'Creating Account...' : (
              <>
                <FiUserPlus /> Create Account
              </>
            )}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
