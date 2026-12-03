import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FaPlus, FaPencilAlt, FaTrash } from 'react-icons/fa';
import api from '../../services/api';
import { fetchCategories } from '../../features/slices/productsSlice';

export default function AdminCategories() {
  const dispatch = useDispatch();
  const { categories, loading } = useSelector((state) => state.products);
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const res = await api.post('/categories', form);
    if (res.data.success) {
      setForm({ name: '', slug: '', description: '' });
      setSaving(false);
      dispatch({ type: 'products/fetchCategories/fulfilled', payload: (await api.get('/categories')).data.categories });
    }
  };

  const update = async (id, data) => {
    const res = await api.put(`/categories/${id}`, data);
    if (res.data.success) {
      dispatch({ type: 'products/fetchCategories/fulfilled', payload: (await api.get('/categories')).data.categories });
    }
  };

  const remove = async (id) => {
    if (window.confirm('Delete this category?')) {
      try {
        await api.delete(`/categories/${id}`);
        dispatch({ type: 'products/fetchCategories/fulfilled', payload: (await api.get('/categories')).data.categories });
      } catch (e) {
        alert(e.message);
      }
    }
  };

  const cats = categories;
  const catList = cats && cats.length ? cats : [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Category Management</h1>
      <p className="text-gray-500 mt-1 mb-8">Create and manage product categories.</p>

      <form onSubmit={submit} className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm mb-8 grid sm:grid-cols-2 gap-4">
        {error && <div className="sm:col-span-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3">{error}</div>}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name</label>
          <input required name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Slug</label>
          <input required name="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
          <input name="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={saving} className="bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition disabled:bg-blue-300">Add Category</button>
        </div>
      </form>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-blue-50 text-gray-600 text-left">
            <tr><th className="px-6 py-4 font-bold">Name</th><th className="px-6 py-4 font-bold">Slug</th><th className="px-6 py-4 font-bold">Description</th><th className="px-6 py-4 font-bold text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {catList.map((c) => (
              <tr key={c._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-bold text-gray-900">{c.name}</td>
                <td className="px-6 py-4 text-gray-600">{c.slug}</td>
                <td className="px-6 py-4 text-gray-600">{c.description}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => update(c._id, { name: c.name, slug: c.slug, description: c.description })} className="bg-blue-50 text-blue-700 font-bold text-sm px-4 py-2 rounded-xl mr-2">Edit</button>
                  <button onClick={() => remove(c._id)} className="bg-red-50 text-red-600 font-bold text-sm px-4 py-2 rounded-xl">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
