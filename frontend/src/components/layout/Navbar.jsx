import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FaSearch, FaShoppingCart, FaUser, FaHeart, FaTachometerAlt, FaSignOutAlt, FaBars, FaTimes, FaHome } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import { useDispatch, useSelector } from 'react-redux';

export default function Navbar() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const cartItems = useSelector((state) => state.cart.items);
  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);

  const submitSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setOpen(false);
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-semibold transition ${isActive ? 'text-blue-700 bg-blue-50' : 'text-gray-600 hover:text-blue-700 hover:bg-blue-50'}`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-blue-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 text-white flex items-center justify-center font-black text-lg shadow">
              B
            </span>
            <span className="text-xl font-extrabold text-blue-900 tracking-tight">Blueshell</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>Home</NavLink>
            <NavLink to="/products" className={navLinkClass}>Shop</NavLink>
            <NavLink to="/categories" className={navLinkClass}>Categories</NavLink>
            <NavLink to="/about" className={navLinkClass}>About</NavLink>
          </nav>

          <form onSubmit={submitSearch} className="hidden lg:flex items-center w-72">
            <div className="relative w-full">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-9 py-2 rounded-full bg-blue-50 border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-600">
                <FaSearch />
              </button>
            </div>
          </form>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link to="/cart" className="relative p-2.5 rounded-full text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition" aria-label="Shopping cart">
              <FaShoppingCart />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-1">
                {isAdmin && (
                  <Link to="/admin" className="p-2.5 rounded-full text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition" title="Admin Dashboard">
                    <FaTachometerAlt />
                  </Link>
                )}
                <Link to="/account" className="p-2.5 rounded-full text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition" title="My Account">
                  <FaUser />
                </Link>
                <button onClick={handleLogout} className="p-2.5 rounded-full text-gray-600 hover:bg-blue-50 hover:text-red-500 transition" title="Logout">
                  <FaSignOutAlt />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2 ml-2">
                <Link to="/login" className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-blue-700">
                  Login
                </Link>
                <Link to="/register" className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-full hover:bg-blue-700 transition">
                  Register
                </Link>
              </div>
            )}

            <button className="md:hidden p-2.5 rounded-full text-gray-600 hover:bg-blue-50" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-blue-100 bg-white px-4 py-4">
          <form onSubmit={submitSearch} className="mb-3">
            <div className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-9 py-2 rounded-full bg-blue-50 border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-600">
                <FaSearch />
              </button>
            </div>
          </form>
          <nav className="flex flex-col gap-1">
            <NavLink to="/" end onClick={() => setOpen(false)} className={navLinkClass}>Home</NavLink>
            <NavLink to="/products" onClick={() => setOpen(false)} className={navLinkClass}>Shop</NavLink>
            <NavLink to="/categories" onClick={() => setOpen(false)} className={navLinkClass}>Categories</NavLink>
            <NavLink to="/about" onClick={() => setOpen(false)} className={navLinkClass}>About</NavLink>
            <NavLink to="/cart" onClick={() => setOpen(false)} className={navLinkClass}>Cart</NavLink>
            {isAuthenticated && <NavLink to="/account" onClick={() => setOpen(false)} className={navLinkClass}>My Account</NavLink>}
            {isAdmin && <NavLink to="/admin" onClick={() => setOpen(false)} className={navLinkClass}>Admin Panel</NavLink>}
          </nav>
          {!isAuthenticated && (
            <div className="flex gap-2 mt-4">
              <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center px-4 py-2.5 rounded-full border border-blue-200 text-blue-700 font-semibold text-sm">Login</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="flex-1 text-center px-4 py-2.5 rounded-full bg-blue-600 text-white font-semibold text-sm">Register</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
