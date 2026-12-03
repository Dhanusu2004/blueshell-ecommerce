import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProduct, fetchCategories, createProduct, updateProduct } from '../../features/slices/productsSlice';

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { product, categories, loading } = useSelector((state) => state.products);

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    brand: '',
    stock: '',
    category: '',
    rating: '4.5',
    featured: false,
  });
  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    if (id) {
      dispatch(fetchProduct(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        description: product.description || '',
        price: product.price ?? '',
        originalPrice: product.originalPrice ?? '',
        brand: product.brand || '',
        stock: product.stock ?? '',
        category: product.category?._id || product.category || '',
        rating: product.rating ?? '4.5',
        featured: !!product.featured,
      });
    }
  }, [product]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('price', form.price);
    formData.append('originalPrice', form.originalPrice || '');
    formData.append('brand', form.brand);
    formData.append('stock', form.stock);
    formData.append('category', form.category);
    formData.append('rating', form.rating);
    formData.append('featured', String(form.featured));
    if (image) {
      formData.append('image', image);
    }

    try {
      if (id) {
        await dispatch(updateProduct({ id, formData }));
      } else {
        await dispatch(createProduct(formData));
      }
      navigate('/admin/products');
    } catch (err) {
      setError(err.message || 'Failed to save product');
      setSaving(false);
    }
  };

  const inputClass = 'w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">{id ? 'Edit Product' : 'Add Product'}</h1>
      <p className="text-gray-500 mt-1 mb-8">Create or update a product in the catalog.</p>

      {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3 mb-5">{error}</div>}

      <form onSubmit={submit} className="bg-white rounded-3xl border border-blue-100 p-8 shadow-sm space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Name</label>
          <input required name="name" value={form.name} onChange={set} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
          <textarea required name="description" rows={4} value={form.description} onChange={set} className={`${inputClass} resize-none`} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price ($)</label>
            <input required type="number" step="0.01" min="0" name="price" value={form.price} onChange={set} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Original Price ($)</label>
            <input type="number" step="0.01" min="0" name="originalPrice" value={form.originalPrice} onChange={set} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Brand</label>
            <input name="brand" value={form.brand} onChange={set} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Stock Quantity</label>
            <input type="number" min="0" name="stock" value={form.stock} onChange={set} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
            <select required name="category" value={form.category} onChange={set} className={inputClass}>
              <option value="">Select category</option>
              {(categories || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Rating (0-5)</label>
            <input type="number" step="0.1" min="0" max="5" name="rating" value={form.rating} onChange={set} className={inputClass} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Image</label>
          <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} className="w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-blue-600" />
          Featured product
        </label>
        <button type="submit" disabled={saving || loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl transition">
          {saving ? 'Saving...' : 'Save Product'}
        </button>
      </form>
    </div>
  );
}
