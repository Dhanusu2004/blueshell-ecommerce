import { useEffect, useState } from 'react';
import api from '../../services/api';
import { getProductImage } from '../../utils/helpers';

export default function AdminInventory() {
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

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">Loading inventory...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Inventory Management</h1>
      <p className="text-gray-500 mt-1 mb-8">Monitor stock levels and product availability.</p>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blue-50 text-gray-600 text-left">
              <tr>
                <th className="px-6 py-4 font-bold">Product</th>
                <th className="px-6 py-4 font-bold">Brand</th>
                <th className="px-6 py-4 font-bold">Price</th>
                <th className="px-6 py-4 font-bold">Stock</th>
                <th className="px-6 py-4 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={getProductImage(p)} alt={p.name} className="w-12 h-12 rounded-xl object-cover bg-blue-50" />
                      <span className="font-bold text-gray-900">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{p.brand}</td>
                  <td className="px-6 py-4 font-bold text-gray-900">${p.price}</td>
                  <td className="px-6 py-4 font-bold text-gray-900">{p.stock}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${p.stock > 0 ? (p.stock < 10 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700') : 'bg-red-100 text-red-700'}`}>
                      {p.stock > 0 ? (p.stock < 10 ? 'Low Stock' : 'In Stock') : 'Out of Stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
