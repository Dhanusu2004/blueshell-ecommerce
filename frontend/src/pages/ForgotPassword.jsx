import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

export default function ForgotPassword() {
  const { error, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [resetToken, setResetToken] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const res = await api.post('/auth/forgot-password', { email });
    if (res.data.success) {
      setMessage(res.data.message);
      if (res.data.resetToken) setResetToken(res.data.resetToken);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-gradient-to-br from-blue-50 to-white">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl border border-blue-100 p-8">
          <h1 className="text-2xl font-extrabold text-gray-900 text-center">Forgot password</h1>
          <p className="text-gray-500 text-center mt-1 mb-6">Enter your email and we'll send reset instructions.</p>

          {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3 mb-5">{error}</div>}

          {message ? (
            <div className="text-center">
              <p className="text-green-600 font-semibold">{message}</p>
              {resetToken && (
                <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-gray-700">
                  <p className="font-semibold">Development reset token:</p>
                  <p className="mt-1 font-mono text-blue-700">{resetToken}</p>
                </div>
              )}
              <Link to="/login" className="inline-block mt-6 text-blue-700 font-semibold hover:underline">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" placeholder="you@example.com" />
              </div>
              <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl transition">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}

          <p className="text-center text-sm text-gray-500 mt-6">
            Remembered it? <Link to="/login" className="text-blue-700 font-semibold hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
