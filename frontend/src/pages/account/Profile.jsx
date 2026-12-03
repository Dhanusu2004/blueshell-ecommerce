import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  const info = [
    { label: 'Name', value: user.name },
    { label: 'Email', value: user.email },
    { label: 'Role', value: user.role },
    { label: 'Phone', value: user.phone || '—' },
    { label: 'Address', value: user.address ? `${user.address.street}, ${user.address.city}, ${user.address.state} ${user.address.postalCode}` : '—' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">My Profile</h1>
      <p className="text-gray-500 mt-1 mb-8">Your account information.</p>

      <div className="bg-white rounded-3xl border border-blue-100 p-8 shadow-sm">
        <dl className="divide-y divide-gray-100">
          {info.map((row) => (
            <div key={row.label} className="py-4 flex justify-between">
              <dt className="text-sm text-gray-500 font-semibold">{row.label}</dt>
              <dd className="text-sm font-semibold text-gray-900">{row.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3 mt-8">
          <Link to="/account/edit-profile" className="bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition">Edit Profile</Link>
          <Link to="/account/change-password" className="bg-gray-100 text-gray-800 font-bold px-6 py-3 rounded-xl hover:bg-gray-200 transition">Change Password</Link>
        </div>
      </div>
    </div>
  );
}
