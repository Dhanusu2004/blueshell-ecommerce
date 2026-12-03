import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaMicrochip, FaGlasses, FaHome, FaRunning, FaTruck, FaShieldAlt, FaRedo, FaHeadset } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchCategories } from '../features/slices/productsSlice';
import ProductCard from '../components/common/ProductCard';
import RatingStars from '../components/common/RatingStars';

const categoryIcons = [FaMicrochip, FaGlasses, FaHome, FaRunning];

const reviews = [
  { name: 'Sarah Mitchell', product: 'Aurora Wireless Headphones', rating: 5, text: 'Absolutely love these headphones. Battery lasts forever and the noise cancelling is studio-grade.' },
  { name: 'David Chen', product: 'Nomad Canvas Backpack', rating: 5, text: 'Built like a tank, fits my laptop perfectly. The vintage wash looks even better over time.' },
  { name: 'Priya Sharma', product: 'Breeze Yoga Mat', rating: 4, text: 'Great grip and very comfortable. Would buy again as a gift.' },
];

export default function Home() {
  const dispatch = useDispatch();
  const { products, loading, categories } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({ featured: true, limit: 8 }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({ sort: 'rating', limit: 4 }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({ sort: 'newest', limit: 4 }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({ limit: 24 }));
  }, [dispatch]);

  const featured = products.filter((p) => p.featured);
  const trending = [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4);
  const newArrivals = [...products].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 4);
  const offers = products.filter((p) => p.originalPrice && p.originalPrice > p.price).slice(0, 4);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const subscribe = (e) => {
    e.preventDefault();
    if (/^\S+@\S+\.\S+$/.test(newsletterEmail)) {
      setSubscribed(true);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-blue-900">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #93c5fd 0, transparent 40%), radial-gradient(circle at 20% 80%, #60a5fa 0, transparent 40%)' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative z-10">
            <span className="inline-block bg-white/15 text-white text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-6 border border-white/30">
              Winter Sale · Up to 40% Off
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
              Gear that moves <span className="text-blue-200">with you</span>
            </h1>
            <p className="mt-6 text-lg text-blue-100 max-w-lg">
              Premium headphones, smart gear and everyday essentials crafted for work, sport and life at home.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/products" className="bg-white text-blue-800 font-bold px-7 py-3.5 rounded-full shadow-lg hover:bg-blue-50 transition inline-flex items-center gap-2">
                Shop Now <FaArrowRight />
              </Link>
              <Link to="/search" className="bg-blue-950/40 text-white font-bold px-7 py-3.5 rounded-full border border-white/40 hover:bg-blue-950/60 transition">
                Explore Deals
              </Link>
            </div>
          </div>
          <div className="relative z-10 hidden lg:block">
            <img src="/images/hero.svg" alt="Premium products" className="w-full drop-shadow-2xl" />
          </div>
        </div>
      </section>

      {/* Category tiles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Shop by Category</h2>
            <p className="text-gray-500 mt-1">Find exactly what you need</p>
          </div>
          <Link to="/categories" className="text-blue-700 font-semibold hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(categories.length ? categories : [{ name: 'Electronics', slug: 'electronics' }, { name: 'Fashion', slug: 'fashion' }, { name: 'Home & Living', slug: 'home-living' }, { name: 'Sports', slug: 'sports' }]).map((cat, idx) => {
            const Icon = categoryIcons[idx % categoryIcons.length];
            return (
              <Link key={cat._id || cat.slug} to={`/products?category=${cat.slug}`} className="bg-white rounded-2xl p-6 border border-blue-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition text-center">
                <span className="inline-flex w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 items-center justify-center mb-3">
                  <Icon size={26} />
                </span>
                <p className="font-bold text-gray-900">{cat.name}</p>
                <p className="text-xs text-gray-500 mt-1">Shop now</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-white border-y border-gray-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Featured Products</h2>
              <p className="text-gray-500 mt-1">Hand-picked favorites</p>
            </div>
            <Link to="/products" className="text-blue-700 font-semibold hover:underline">View all</Link>
          </div>
          {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{[1,2,3,4].map(i => <div key={i} className="h-80 bg-gray-100 rounded-2xl animate-pulse" />)}</div> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Trending */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Trending Now</h2>
            <p className="text-gray-500 mt-1">Most loved by our customers</p>
          </div>
          <Link to="/products?sort=rating" className="text-blue-700 font-semibold hover:underline">View all</Link>
        </div>
        {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{[1,2,3,4].map(i => <div key={i} className="h-80 bg-gray-100 rounded-2xl animate-pulse" />)}</div> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trending.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      {/* New arrivals */}
      <section className="bg-white border-y border-gray-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">New Arrivals</h2>
              <p className="text-gray-500 mt-1">Fresh drops from the catalog</p>
            </div>
            <Link to="/products?sort=newest" className="text-blue-700 font-semibold hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      </section>

      {/* Offers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(circle at 90% 10%, #93c5fd 0, transparent 45%)' }} />
          <h2 className="text-2xl sm:text-3xl font-extrabold">Special Offers</h2>
          <p className="mt-2 text-blue-100 max-w-xl">Save up to 40% on selected premium gear. Limited stock available.</p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {offers.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { icon: FaTruck, title: 'Free Shipping', text: 'On orders over $100' },
            { icon: FaShieldAlt, title: 'Secure Payment', text: 'Protected checkout' },
            { icon: FaRedo, title: 'Easy Returns', text: '30-day return policy' },
          ].map((b, i) => (
            <div key={i} className="bg-white rounded-2xl border border-blue-100 p-6 flex items-center gap-4">
              <span className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><b.icon size={22} /></span>
              <div>
                <p className="font-bold text-gray-900">{b.title}</p>
                <p className="text-sm text-gray-500">{b.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-white border-y border-gray-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">What Our Customers Say</h2>
            <p className="text-gray-500 mt-2">Real reviews from real buyers</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r, i) => (
              <div key={i} className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                <RatingStars rating={r.rating} size={16} />
                <p className="mt-3 text-gray-700 italic">"{r.text}"</p>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.product}</p>
                  </div>
                  <span className="text-3xl text-blue-200">"</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-gradient-to-r from-blue-700 to-blue-900 rounded-3xl p-8 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Stay in the loop</h2>
          <p className="mt-2 text-blue-100 max-w-lg mx-auto">Subscribe for exclusive deals, new arrivals and member discounts.</p>
          {subscribed ? (
            <p className="mt-6 text-green-300 font-semibold">Thanks for subscribing! Check your inbox.</p>
          ) : (
            <form onSubmit={subscribe} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 px-4 py-3 rounded-full bg-white text-gray-900 focus:outline-none"
              />
              <button type="submit" className="bg-white text-blue-800 font-bold px-6 py-3 rounded-full hover:bg-blue-50 transition">Subscribe</button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
