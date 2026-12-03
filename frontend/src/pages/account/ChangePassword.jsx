import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

export default function ChangePassword() {
  const { changePassword, loading, error, update } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [message, setMessage] = useState('');

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      setMessage('New passwords do not match');
      return;
    }
    const res = await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
    if (res.meta?.requestStatus === 'fulfilled') {
      setMessage('Password changed successfully');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Change Password</h1>
      <p className="text-gray-500 mt-1 mb-8">Keep your account secure.</p>

      {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3 mb-5">{error}</div>}
      {message && <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl p-3 mb-5">{message}</div>}

      <form onSubmit={submit} className="bg-white rounded-3xl border border-blue-100 p-8 shadow-sm space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Current Password</label>
          <input type="password" required name="currentPassword" value={form.currentPassword} onChange={set} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
          <input type="password" required name="newPassword" value={form.newPassword} onChange={set} minLength={6} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm New Password</label>
          <input type="password" required name="confirmPassword" value={form.confirmPassword} onChange={set} minLength={6} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl transition">
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
