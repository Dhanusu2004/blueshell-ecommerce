import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getProductImage } from '../../utils/helpers';

export default function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const res = await api.get('/products', { params: { limit: 100 } });
      setProducts(res.data.products || []);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const remove = async (id) => {
    if (window.confirm('Delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        setProducts((prev) => prev.filter((p) => p._id !== id));
      } catch (e) {
        alert(e.message);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Product Management</h1>
          <p className="text-gray-500 mt-1">Manage your product catalog.</p>
        </div>
        <button onClick={() => navigate('/admin/products/new')} className="bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition">Add Product</button>
      </div>

      {loading ? <p className="text-gray-500 mt-6">Loading products...</p> : (
        <div className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden mt-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-blue-50 text-gray-600 text-left">
                <tr>
                  <th className="px-6 py-4 font-bold">Product</th>
                  <th className="px-6 py-4 font-bold">Price</th>
                  <th className="px-6 py-4 font-bold">Stock</th>
                  <th className="px-6 py-4 font-bold">Rating</th>
                  <th className="px-6 py-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={getProductImage(p)} alt={p.name} className="w-12 h-12 rounded-xl object-cover bg-blue-50" />
                        <div>
                          <p className="font-bold text-gray-900">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">${p.price}</td>
                    <td className="px-6 py-4">
                      <span className={`font-bold ${p.stock < 10 ? 'text-red-600' : 'text-gray-900'}`}>{p.stock}</span>
                    </td>
                    <td className="px-6 py-4">{p.rating}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => navigate(`/admin/products/${p._id}/edit`)} className="bg-blue-50 text-blue-700 font-bold text-sm px-4 py-2 rounded-xl hover:bg-blue-100 transition mr-2">Edit</button>
                      <button onClick={() => remove(p._id)} className="bg-red-50 text-red-600 font-bold text-sm px-4 py-2 rounded-xl hover:bg-red-100 transition">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
