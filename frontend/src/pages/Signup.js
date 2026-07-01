import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

const Signup = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', location: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [pwdErrors, setPwdErrors] = useState([]);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const validatePassword = (pwd) => {
    const errs = [];
    if (pwd.length < 8) errs.push('At least 8 characters');
    if (!/[A-Z]/.test(pwd)) errs.push('One uppercase letter');
    if (!/[a-z]/.test(pwd)) errs.push('One lowercase letter');
    if (!/[0-9]/.test(pwd)) errs.push('One number');
    setPwdErrors(errs);
    return errs.length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword(form.password)) {
      setError('Please meet all password requirements');
      return;
    }
    setLoading(true);
    setError('');
    const result = await signup(form);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setForm({...form, [field]: val});
    if (field === 'password') validatePassword(val);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-400 via-green-500 to-emerald-600 p-4">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <span className="text-5xl mb-4 block">🌾</span>
          <h1 className="text-3xl font-bold gradient-text">Farm Assist</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Create your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
            <input type="text" required className="input-field" placeholder="Your name"
              value={form.name} onChange={handleChange('name')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input type="email" required className="input-field" placeholder="farmer@example.com"
              value={form.email} onChange={handleChange('email')} />
          </div>
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
            <input type={showPwd ? 'text' : 'password'} required className="input-field pr-10" placeholder="Create password"
              value={form.password} onChange={handleChange('password')} minLength={8} />
            <button type="button" onClick={() => setShowPwd(!showPwd)}
              className="absolute right-3 top-9 text-gray-500 hover:text-gray-700 text-lg">
              {showPwd ? '🙈' : '👁️'}
            </button>
            {pwdErrors.length > 0 && (
              <div className="mt-1 space-y-0.5">
                {pwdErrors.map((err, i) => (
                  <p key={i} className="text-xs text-red-500 dark:text-red-400">• {err}</p>
                ))}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone (optional)</label>
            <input type="tel" className="input-field" placeholder="Phone number"
              value={form.phone} onChange={handleChange('phone')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location (optional)</label>
            <input type="text" className="input-field" placeholder="City, State"
              value={form.location} onChange={handleChange('location')} />
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-lg text-center">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full text-base py-3">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating Account...
              </span>
            ) : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-green-600 hover:text-green-700 dark:text-green-400">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
