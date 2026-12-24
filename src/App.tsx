import { useState, useEffect } from 'react';
import { tables, Query, STRIDE_DATABASE_ID, STRIDE_PRODUCTS_TABLE } from './lib/appwrite';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Truck,
  Shield,
  RotateCcw,
  Heart,
  Instagram,
  Twitter,
  Facebook,
  Sun,
  Moon,
  Package,
  CheckCircle,
  Clock,
  MapPin,
} from 'lucide-react';

// Types
interface TrackingStep {
  status: string;
  date: string;
  completed: boolean;
  current?: boolean;
}

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  status: string;
  orderDate: string;
  estimatedDelivery: string;
  items: OrderItem[];
  tracking: TrackingStep[];
}

interface MockOrders {
  [key: string]: Order;
}

// Mock order data - will be replaced with backend
const mockOrders: MockOrders = {
  'ORD-123456': {
    id: 'ORD-123456',
    status: 'In Transit',
    orderDate: '2026-01-15',
    estimatedDelivery: '2026-01-20',
    items: [
      { name: 'Air Velocity Pro', quantity: 1, price: 189 }
    ],
    tracking: [
      { status: 'Order Placed', date: '2026-01-15 10:30 AM', completed: true },
      { status: 'Processing', date: '2026-01-15 02:15 PM', completed: true },
      { status: 'Shipped', date: '2026-01-16 09:00 AM', completed: true },
      { status: 'In Transit', date: '2026-01-17 03:45 PM', completed: true, current: true },
      { status: 'Out for Delivery', date: '', completed: false },
      { status: 'Delivered', date: '', completed: false },
    ]
  },
  'ORD-789012': {
    id: 'ORD-789012',
    status: 'Delivered',
    orderDate: '2026-01-10',
    estimatedDelivery: '2026-01-14',
    items: [
      { name: 'Court Dominator X', quantity: 1, price: 215 }
    ],
    tracking: [
      { status: 'Order Placed', date: '2026-01-10 11:20 AM', completed: true },
      { status: 'Processing', date: '2026-01-10 03:45 PM', completed: true },
      { status: 'Shipped', date: '2026-01-11 08:30 AM', completed: true },
      { status: 'In Transit', date: '2026-01-12 02:15 PM', completed: true },
      { status: 'Out for Delivery', date: '2026-01-14 09:00 AM', completed: true },
      { status: 'Delivered', date: '2026-01-14 04:30 PM', completed: true, current: true },
    ]
  }
};

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('darkMode');
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <Router>
      <div className={`min-h-screen font-sans transition-colors duration-300 ${darkMode ? 'bg-gray-950 text-gray-100' : 'bg-white text-gray-900'}`}>
        <Layout darkMode={darkMode} setDarkMode={setDarkMode}>
          <Routes>
            <Route path="/" element={<HomePage darkMode={darkMode} />} />
            <Route path="/track-order" element={<OrderTrackingPage darkMode={darkMode} />} />
          </Routes>
        </Layout>
      </div>
    </Router>
  );
}

function Layout({ children, darkMode, setDarkMode }: { children: React.ReactNode; darkMode: boolean; setDarkMode: (value: boolean) => void }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount] = useState(0);
  const [wishlistCount] = useState(0);
  const location = useLocation();

  return (
    <>
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-lg border-b transition-colors duration-300 ${darkMode ? 'bg-gray-950/80 border-gray-800' : 'bg-white/80 border-gray-100'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-gray-900 to-gray-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-xl font-bold tracking-tight">STRIDE</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <Link to="/" className={`text-sm font-medium transition ${location.pathname === '/' ? (darkMode ? 'text-white' : 'text-black') : (darkMode ? 'hover:text-gray-400' : 'hover:text-gray-600')}`}>Home</Link>
              <Link to="/track-order" className={`text-sm font-medium transition ${location.pathname === '/track-order' ? (darkMode ? 'text-white' : 'text-black') : (darkMode ? 'hover:text-gray-400' : 'hover:text-gray-600')}`}>Track Order</Link>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-full transition ${darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button className={`hidden md:block p-2 rounded-full transition ${darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}>
                <Search size={20} />
              </button>
              <button className={`p-2 rounded-full transition relative ${darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}>
                <Heart size={20} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>
              <button className={`p-2 rounded-full transition relative ${darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}>
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-xs rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
              <button
                className={`md:hidden p-2 rounded-full transition ${darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={`md:hidden overflow-hidden border-t transition-colors duration-300 ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}
            >
              <div className="px-4 py-4 space-y-3">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium py-2">Home</Link>
                <Link to="/track-order" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium py-2">Track Order</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="pt-16">
        {children}
      </main>

      {/* Footer */}
      <footer className={`pt-16 pb-8 transition-colors duration-300 ${darkMode ? 'bg-black text-gray-300' : 'bg-gray-900 text-gray-300'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-12 border-b border-gray-800">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${darkMode ? 'bg-gradient-to-br from-gray-200 to-gray-400' : 'bg-gradient-to-br from-white to-gray-400'}`}>
                  <span className="text-black font-bold text-sm">S</span>
                </div>
                <span className="text-xl font-bold text-white tracking-tight">STRIDE</span>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                Premium footwear for every step of your journey. Quality, comfort, and style since 2020.
              </p>
              <div className="flex gap-3">
                <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition">
                  <Instagram size={16} />
                </a>
                <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition">
                  <Twitter size={16} />
                </a>
                <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition">
                  <Facebook size={16} />
                </a>
              </div>
            </div>

            {/* Shop */}
            <div>
              <h4 className="text-white font-semibold mb-4">Shop</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">New Arrivals</a></li>
                <li><a href="#" className="hover:text-white transition">Men's Shoes</a></li>
                <li><a href="#" className="hover:text-white transition">Women's Shoes</a></li>
                <li><a href="#" className="hover:text-white transition">Kids' Shoes</a></li>
                <li><a href="#" className="hover:text-white transition">Sale</a></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/track-order" className="hover:text-white transition">Track Order</Link></li>
                <li><a href="#" className="hover:text-white transition">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition">Size Guide</a></li>
                <li><a href="#" className="hover:text-white transition">Shipping Info</a></li>
                <li><a href="#" className="hover:text-white transition">Returns</a></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
                <li><a href="#" className="hover:text-white transition">Sustainability</a></li>
                <li><a href="#" className="hover:text-white transition">Press</a></li>
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">© 2026 STRIDE. All rights reserved.</p>
            <div className="flex gap-6 text-sm text-gray-500">
              <a href="#" className="hover:text-white transition">Terms</a>
              <a href="#" className="hover:text-white transition">Privacy</a>
              <a href="#" className="hover:text-white transition">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

type StoreProduct = {
  $id: string;
  name: string;
  description?: string;
  price: number;
  compare_at_price?: number;
  category?: string;
  image_urls?: string;
  featured?: boolean;
};

function ProductShowcase({ darkMode }: { darkMode: boolean }) {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const result = await tables.listRows({
          databaseId: STRIDE_DATABASE_ID,
          tableId: STRIDE_PRODUCTS_TABLE,
          queries: [Query.equal('active', true), Query.limit(12)]
        });
        if (active) setProducts((result.rows || []) as StoreProduct[]);
      } catch (error) {
        console.error('Unable to load the STRIDE catalogue', error);
        if (active) setCatalogError('The catalogue is temporarily unavailable. Please try again shortly.');
      } finally {
        if (active) setLoadingProducts(false);
      }
    }
    loadProducts();
    return () => { active = false; };
  }, []);

  const money = (amount: number) => new Intl.NumberFormat('en-NG', {
    style: 'currency', currency: 'NGN', maximumFractionDigits: 0
  }).format(amount);

  return (
    <section id="products" className={`py-20 transition-colors duration-300 ${darkMode ? 'bg-gray-950' : 'bg-white'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-blue-600 mb-3">The STRIDE edit</p>
            <h2 className="text-3xl sm:text-4xl font-bold">Shop the collection</h2>
            <p className={`mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Find your next favourite pair.</p>
          </div>
          <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Live catalogue</span>
        </div>
        {loadingProducts ? (
          <div className="py-16 text-center text-sm text-gray-500">Loading the latest collection…</div>
        ) : catalogError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">{catalogError}</div>
        ) : products.length === 0 ? (
          <div className={`rounded-3xl border border-dashed p-12 text-center ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-gray-50'}`}>
            <ShoppingBag className="mx-auto mb-4 text-gray-400" size={30} />
            <h3 className="text-lg font-semibold">The collection is being prepared</h3>
            <p className={`mt-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>New products will appear here as soon as the store catalogue is updated.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => {
              const image = product.image_urls?.split(',')[0]?.trim();
              return (
                <article key={product.$id} className={`group overflow-hidden rounded-2xl border ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-100 bg-white'}`}>
                  <div className={`aspect-[4/5] overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                    {image ? <img src={image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="h-full flex items-center justify-center text-gray-400"><Package size={34} /></div>}
                  </div>
                  <div className="p-5">
                    {product.category && <p className="text-xs uppercase tracking-wider text-gray-500 mb-2">{product.category}</p>}
                    <h3 className="font-semibold text-base">{product.name}</h3>
                    {product.description && <p className={`mt-2 text-sm line-clamp-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{product.description}</p>}
                    <div className="mt-4 flex items-center gap-3">
                      <span className="font-bold">{money(product.price)}</span>
                      {product.compare_at_price && product.compare_at_price > product.price && <span className="text-sm text-gray-400 line-through">{money(product.compare_at_price)}</span>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function HomePage({ darkMode }) {
  return (
    <>
      {/* Hero Section */}
      <section className="pt-16">
        <div className={`relative overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-gradient-to-br from-gray-900 to-gray-800' : 'bg-gradient-to-br from-gray-50 to-gray-100'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-8 items-center min-h-[80vh]">
              {/* Text Content */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="py-12 lg:py-0"
              >
                <span className="inline-block px-3 py-1 bg-black text-white text-xs font-semibold rounded-full mb-4">
                  NEW COLLECTION 2026
                </span>
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight tracking-tight">
                  Step Into
                  <br />
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    The Future
                  </span>
                </h1>
                <p className={`mt-6 text-lg max-w-md transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Discover our latest collection of premium footwear designed for performance, comfort, and style. Engineered for those who move forward.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <button className={`px-8 py-4 font-semibold rounded-full transition-all hover:scale-105 shadow-lg ${darkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-gray-800'}`}>
                    Shop Now
                  </button>
                  <button className={`px-8 py-4 border-2 font-semibold rounded-full transition-all hover:scale-105 ${darkMode ? 'border-gray-600 hover:border-white' : 'border-gray-300 hover:border-black'}`}>
                    Explore Collection
                  </button>
                </div>
                <div className="mt-10 flex items-center gap-8">
                  <div>
                    <p className="text-2xl font-bold">500+</p>
                    <p className={`text-sm transition-colors duration-300 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Styles Available</p>
                  </div>
                  <div className={`w-px h-10 ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`}></div>
                  <div>
                    <p className="text-2xl font-bold">50K+</p>
                    <p className={`text-sm transition-colors duration-300 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Happy Customers</p>
                  </div>
                  <div className={`w-px h-10 ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`}></div>
                  <div>
                    <p className="text-2xl font-bold">4.9★</p>
                    <p className={`text-sm transition-colors duration-300 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Average Rating</p>
                  </div>
                </div>
              </motion.div>

              {/* Hero Image */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-3xl"></div>
                <img
                  src="https://image.qwenlm.ai/generated-images/7beac4b1-d598-41cc-aee4-5d41726ff4a5/_result.png"
                  alt="Featured Shoe"
                  className="relative w-full max-w-lg mx-auto drop-shadow-2xl hover:scale-105 transition-transform duration-500"
                />
                {/* Floating price tag */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className={`absolute top-10 right-10 rounded-2xl shadow-xl p-4 transition-colors duration-300 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
                >
                  <p className={`text-xs transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Starting from</p>
                  <p className="text-2xl font-bold">$129</p>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={`py-20 transition-colors duration-300 ${darkMode ? 'bg-gray-950' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Truck, title: 'Free Shipping', desc: 'On orders over $100' },
              { icon: Shield, title: 'Secure Payment', desc: '100% secure checkout' },
              { icon: RotateCcw, title: 'Easy Returns', desc: '30-day return policy' },
              { icon: Package, title: 'Order Tracking', desc: 'Real-time updates' },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6"
              >
                <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 transition-colors duration-300 ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <feature.icon size={24} className={darkMode ? 'text-gray-300' : 'text-gray-700'} />
                </div>
                <h3 className="font-semibold text-lg">{feature.title}</h3>
                <p className={`mt-1 text-sm transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <ProductShowcase darkMode={darkMode} />

      {/* CTA Banner */}
      <section className={`py-20 transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative bg-gradient-to-br from-gray-900 to-black rounded-3xl overflow-hidden p-12 sm:p-16"
          >
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500 rounded-full blur-3xl"></div>
            </div>
            <div className="relative z-10 max-w-xl">
              <h2 className="text-3xl sm:text-5xl font-bold text-white leading-tight">
                Get 20% Off Your First Order
              </h2>
              <p className="mt-4 text-gray-300 text-lg">
                Sign up for our newsletter and receive an exclusive discount code for your first purchase.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-5 py-4 bg-white/10 border border-white/20 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-white/50 transition"
                />
                <button className="px-8 py-4 bg-white text-black font-semibold rounded-full hover:bg-gray-100 transition-all hover:scale-105">
                  Subscribe
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

function OrderTrackingPage({ darkMode }) {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrackOrder = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);

    // Simulate API call
    setTimeout(() => {
      const foundOrder = mockOrders[orderId.toUpperCase()];
      if (foundOrder) {
        setOrder(foundOrder);
      } else {
        setError('Order not found. Please check your order ID and try again.');
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <section className={`py-12 min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-950' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Track Your Order</h1>
          <p className={`text-lg transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Enter your order ID to see the latest status
          </p>
        </motion.div>

        {/* Search Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-2xl p-8 mb-8 transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-white'} shadow-lg`}
        >
          <form onSubmit={handleTrackOrder} className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Enter Order ID (e.g., ORD-123456)"
              className={`flex-1 px-5 py-4 border rounded-xl focus:outline-none focus:ring-2 transition-colors duration-300 ${
                darkMode 
                  ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:ring-white' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:ring-black'
              }`}
            />
            <button
              type="submit"
              disabled={loading || !orderId}
              className={`px-8 py-4 font-semibold rounded-xl transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                darkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-gray-800'
              }`}
            >
              {loading ? 'Tracking...' : 'Track Order'}
            </button>
          </form>
          <p className={`mt-4 text-sm transition-colors duration-300 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
            Demo order IDs: ORD-123456, ORD-789012
          </p>
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-6 mb-8 transition-colors duration-300 ${darkMode ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'} border`}
          >
            <p className={darkMode ? 'text-red-400' : 'text-red-600'}>{error}</p>
          </motion.div>
        )}

        {/* Order Details */}
        {order && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Order Summary */}
            <div className={`rounded-2xl p-8 transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-white'} shadow-lg`}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Order #{order.id}</h2>
                  <p className={`text-sm transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Placed on {new Date(order.orderDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div className={`px-4 py-2 rounded-full font-semibold ${
                  order.status === 'Delivered' 
                    ? 'bg-green-100 text-green-700' 
                    : order.status === 'In Transit'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {order.status}
                </div>
              </div>

              <div className={`pt-6 border-t ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
                <h3 className="font-semibold mb-4">Items</h3>
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-2">
                    <span>{item.name} × {item.quantity}</span>
                    <span className="font-semibold">${item.price}</span>
                  </div>
                ))}
                <div className={`mt-4 pt-4 border-t ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Estimated Delivery</span>
                    <span className="font-semibold">
                      {new Date(order.estimatedDelivery).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tracking Timeline */}
            <div className={`rounded-2xl p-8 transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-white'} shadow-lg`}>
              <h3 className="text-xl font-bold mb-6">Tracking History</h3>
              <div className="space-y-0">
                {order.tracking.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex gap-4"
                  >
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        step.completed
                          ? step.current
                            ? 'bg-blue-500 text-white'
                            : 'bg-green-500 text-white'
                          : darkMode ? 'bg-gray-800 text-gray-600' : 'bg-gray-200 text-gray-400'
                      }`}>
                        {step.completed ? <CheckCircle size={20} /> : <Clock size={20} />}
                      </div>
                      {index < order.tracking.length - 1 && (
                        <div className={`w-0.5 h-12 ${
                          step.completed ? 'bg-green-500' : darkMode ? 'bg-gray-800' : 'bg-gray-200'
                        }`}></div>
                      )}
                    </div>
                    <div className="flex-1 pb-8">
                      <p className={`font-semibold ${step.completed ? '' : darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        {step.status}
                      </p>
                      {step.date && (
                        <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {step.date}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default App;
