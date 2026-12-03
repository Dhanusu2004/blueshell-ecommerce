import { Link } from 'react-router-dom';
import { FaShieldAlt, FaTruck, FaRedo, FaHeadset } from 'react-icons/fa';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="text-3xl font-extrabold text-gray-900">About Blueshell</h1>
      <p className="text-gray-500 mt-1 mb-8">Who we are and why we build.</p>

      <div className="bg-white rounded-3xl border border-blue-100 p-8 mb-8">
        <h2 className="text-xl font-bold text-gray-900">Our Story</h2>
        <p className="mt-3 text-gray-700 leading-relaxed">
          Blueshell E-Commerce started with a simple idea: premium gear should not be out of reach.
          What began as a small team with a love for thoughtful design has grown into a full commerce
          platform selling headphones, smart wearables, bags, home essentials and sports gear.
        </p>
        <p className="mt-3 text-gray-700 leading-relaxed">
          Every product in our catalog is hand-tested by our team before it ships, and we stand behind
          it with honest reviews and a hassle-free return policy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { icon: FaTruck, title: 'Quality First', text: 'We curate products that are durable, repairable and built to last.' },
          { icon: FaShieldAlt, title: 'Buyer Protection', text: 'Every order is protected with secure payment and easy returns.' },
          { icon: FaRedo, title: '30-Day Returns', text: 'Changed your mind? Return it within 30 days, no questions asked.' },
          { icon: FaHeadset, title: 'Human Support', text: 'Real humans, real answers. Reach us any time via the contact page.' },
        ].map((f, i) => (
          <div key={i} className="bg-white rounded-2xl border border-blue-100 p-6">
            <span className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><f.icon size={22} /></span>
            <h3 className="font-bold text-gray-900 mt-3">{f.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{f.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link to="/products" className="bg-blue-600 text-white font-bold px-8 py-3.5 rounded-full hover:bg-blue-700 transition inline-block">Start Shopping</Link>
      </div>
    </div>
  );
}
