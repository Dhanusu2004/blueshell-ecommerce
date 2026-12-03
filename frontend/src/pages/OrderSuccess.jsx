import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        setOrder(res.data.order);
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <div className="bg-white rounded-3xl border border-blue-100 p-10 shadow-sm">
        <div className="w-20 h-20 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center text-4xl">✓</div>
        <h1 className="text-3xl font-extrabold text-gray-900 mt-6">Order Placed Successfully!</h1>
        <p className="text-gray-500 mt-2">Thank you for shopping with Blueshell. Your order has been confirmed.</p>
        {order && (
          <div className="mt-6 bg-blue-50 rounded-2xl p-6">
            <p className="text-sm text-gray-500">Order ID</p>
            <p className="text-xl font-extrabold text-blue-700 mt-1">{order._id}</p>
            <p className="text-sm text-gray-500 mt-3">Total Amount</p>
            <p className="text-xl font-extrabold text-gray-900 mt-1">${order.totalAmount?.toFixed(2)}</p>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3 mt-8 justify-center">
          <Link to="/account/orders" className="bg-blue-600 text-white font-bold px-8 py-3.5 rounded-full hover:bg-blue-700 transition">View My Orders</Link>
          <Link to="/products" className="bg-gray-100 text-gray-800 font-bold px-8 py-3.5 rounded-full hover:bg-gray-200 transition">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
