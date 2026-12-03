import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';
import { getProductImage } from '../../utils/helpers';

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.order);
      setLoading(false);
    };
    fetchOrder();
  }, [id]);

  const cancelOrder = async () => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      const res = await api.post(`/orders/${id}/cancel`);
      setOrder(res.data.order);
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">Loading order...</div>;
  }

  if (!order) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">Order not found.</div>;
  }

  const steps = ['pending', 'confirmed', 'shipped', 'delivered'];
  const currentStep = steps.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Order Details</h1>
      <p className="text-gray-500 mt-1 mb-8">Order #{order._id}</p>

      <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">Status</h2>
        <div className="mt-5">
          {order.status === 'cancelled' ? (
            <span className="bg-red-100 text-red-700 font-bold text-sm px-4 py-2 rounded-full uppercase">Cancelled</span>
          ) : (
            <div className="flex items-center">
              {steps.map((s, i) => (
                <div key={s} className="flex-1 flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${i <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>{i + 1}</div>
                  {i < steps.length - 1 && <div className={`h-1 flex-1 mx-2 rounded ${i < currentStep ? 'bg-blue-600' : 'bg-gray-200'}`} />}
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            {steps.map((s) => <span key={s} className="capitalize">{s}</span>)}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Items</h2>
          <div className="mt-4 space-y-3">
            {order.items?.map((item) => (
              <div key={item.product} className="flex items-center gap-3">
                <img src={getProductImage({ image: item.image })} alt={item.name} className="w-14 h-14 rounded-xl object-cover bg-blue-50 border border-gray-100" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">Qty: {item.quantity} × ${item.price}</p>
                </div>
                <p className="text-sm font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t flex justify-between font-bold text-gray-900">
            <span>Total</span><span>${order.totalAmount?.toFixed(2)}</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Shipping Address</h2>
          <div className="mt-3 text-sm text-gray-700 space-y-1">
            <p><span className="font-semibold">Name:</span> {order.shippingAddress?.name}</p>
            <p><span className="font-semibold">Email:</span> {order.shippingAddress?.email}</p>
            <p><span className="font-semibold">Phone:</span> {order.shippingAddress?.phone || '—'}</p>
            <p><span className="font-semibold">Address:</span> {order.shippingAddress?.address}</p>
            <p><span className="font-semibold">City:</span> {order.shippingAddress?.city}</p>
            <p><span className="font-semibold">State:</span> {order.shippingAddress?.state || '—'}</p>
            <p><span className="font-semibold">Postal Code:</span> {order.shippingAddress?.postalCode || '—'}</p>
            <p><span className="font-semibold">Country:</span> {order.shippingAddress?.country}</p>
          </div>
          <div className="mt-4 pt-4 border-t text-sm text-gray-700 space-y-1">
            <p><span className="font-semibold">Payment Method:</span> {order.paymentMethod}</p>
            <p><span className="font-semibold">Payment Status:</span> {order.paymentStatus}</p>
          </div>
          {(order.status === 'pending' || order.status === 'confirmed') && (
            <button onClick={cancelOrder} className="mt-6 w-full bg-red-50 text-red-600 font-bold py-3 rounded-xl hover:bg-red-100 transition">Cancel Order</button>
          )}
        </div>
      </div>
    </div>
  );
}
