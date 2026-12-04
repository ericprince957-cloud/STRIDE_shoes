import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Star,
  Truck,
  Shield,
  RotateCcw,
  Heart,
  ChevronRight,
  Instagram,
  Twitter,
  Facebook,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';

const products = [
  {
    id: 1,
    name: 'Air Velocity Pro',
    category: 'Running',
    price: 189,
    originalPrice: 220,
    rating: 4.8,
    reviews: 342,
    image: 'https://image.qwenlm.ai/generated-images/85dad987-8b6d-4bfd-8552-a7a1f647d845/_result.png',
    badge: 'Best Seller',
  },
  {
    id: 2,
    name: 'Court Dominator X',
    category: 'Basketball',
    price: 215,
    originalPrice: null,
    rating: 4.9,
    reviews: 189,
    image: 'https://image.qwenlm.ai/generated-images/3f0f5503-422b-4752-9cfe-dd1e5509bce2/_result.png',
    badge: 'New',
  },
  {
    id: 3,
    name: 'Trail Blazer GTX',
    category: 'Hiking',
    price: 165,
    originalPrice: 195,
    rating: 4.7,
    reviews: 256,
    image: 'https://image.qwenlm.ai/generated-images/4ad5d4ee-e475-49b8-a6b6-5f650c676451/_result.png',
    badge: null,
  },
  {
    id: 4,
    name: 'Elegance Stiletto',
    category: 'Formal',
    price: 145,
    originalPrice: null,
    rating: 4.6,
    reviews: 98,
    image: 'https://image.qwenlm.ai/generated-images/90471472-8c07-4654-a237-d76e9ed70cb4/_result.png',
    badge: 'Trending',
  },
  {
    id: 5,
    name: 'Oxford Classic',
    category: 'Formal',
    price: 198,
    originalPrice: 240,
    rating: 4.8,
    reviews: 167,
    image: 'https://image.qwenlm.ai/generated-images/494f79ee-dafe-490a-8410-36d75e1b0181/_result.png',
    badge: null,
  },
  {
    id: 6,
    name: 'Urban Flex Runner',
    category: 'Lifestyle',
    price: 129,
    originalPrice: 155,
    rating: 4.5,
    reviews: 421,
    image: 'https://image.qwenlm.ai/generated-images/85dad987-8b6d-4bfd-8552-a7a1f647d845/_result.png',
    badge: 'Sale',
  },
];

const categories = [
  { name: 'Running', count: 48, color: 'from-blue-500 to-cyan-400' },
  { name: 'Basketball', count: 32, color: 'from-red-500 to-orange-400' },
  { name: 'Hiking', count: 27, color: 'from-green-500 to-emerald-400' },
  { name: 'Lifestyle', count: 56, color: 'from-purple-500 to-pink-400' },
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [wishlist, setWishlist] = useState<number[]>([]);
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

  const toggleWishlist = (id: number) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addToCart = () => {
    setCartCount((prev) => prev + 1);
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${darkMode ? 'bg-gray-950 text-gray-100' : 'bg-white text-gray-900'}`}>
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-lg border-b transition-colors duration-300 ${darkMode ? 'bg-gray-950/80 border-gray-800' : 'bg-white/80 border-gray-100'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-gray-900 to-gray-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-xl font-bold tracking-tight">STRIDE</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#" className={`text-sm font-medium transition ${darkMode ? 'hover:text-gray-400' : 'hover:text-gray-600'}`}>New Arrivals</a>
              <a href="#" className={`text-sm font-medium transition ${darkMode ? 'hover:text-gray-400' : 'hover:text-gray-600'}`}>Men</a>
              <a href="#" className={`text-sm font-medium transition ${darkMode ? 'hover:text-gray-400' : 'hover:text-gray-600'}`}>Women</a>
              <a href="#" className={`text-sm font-medium transition ${darkMode ? 'hover:text-gray-400' : 'hover:text-gray-600'}`}>Kids</a>
              <a href="#" className="text-sm font-medium text-red-500 hover:text-red-600 transition">Sale</a>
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
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {wishlist.length}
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
                <a href="#" className="block text-sm font-medium py-2">New Arrivals</a>
                <a href="#" className="block text-sm font-medium py-2">Men</a>
                <a href="#" className="block text-sm font-medium py-2">Women</a>
                <a href="#" className="block text-sm font-medium py-2">Kids</a>
                <a href="#" className="block text-sm font-medium py-2 text-red-500">Sale</a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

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

      {/* Categories Section */}
      <section className={`py-20 transition-colors duration-300 ${darkMode ? 'bg-gray-950' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold">Shop by Category</h2>
            <p className={`mt-3 transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Find the perfect pair for every occasion</p>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat, index) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative overflow-hidden rounded-2xl cursor-pointer"
              >
                <div className={`bg-gradient-to-br ${cat.color} p-8 h-48 flex flex-col justify-between`}>
                  <h3 className="text-white text-xl font-bold">{cat.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-white/80 text-sm">{cat.count} styles</span>
                    <ChevronRight className="text-white group-hover:translate-x-1 transition-transform" size={20} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className={`py-20 transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold">Trending Now</h2>
              <p className={`mt-3 transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Our most popular picks this season</p>
            </div>
            <button className="hidden sm:flex items-center gap-2 text-sm font-semibold hover:gap-3 transition-all">
              View All <ArrowRight size={16} />
            </button>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`group rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
              >
                {/* Product Image */}
                <div className={`relative p-8 overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  {product.badge && (
                    <span className={`absolute top-4 left-4 px-2 py-1 text-xs font-semibold rounded-full ${
                      product.badge === 'Sale' ? 'bg-red-100 text-red-600' :
                      product.badge === 'New' ? 'bg-green-100 text-green-600' :
                      product.badge === 'Best Seller' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-purple-100 text-purple-600'
                    }`}>
                      {product.badge}
                    </span>
                  )}
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className={`absolute top-4 right-4 p-2 rounded-full shadow-md hover:scale-110 transition-transform ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
                  >
                    <Heart
                      size={16}
                      className={wishlist.includes(product.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}
                    />
                  </button>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 object-contain group-hover:scale-110 transition-transform duration-500"
                  />
                </div>

                {/* Product Info */}
                <div className="p-5">
                  <p className={`text-xs uppercase tracking-wide transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{product.category}</p>
                  <h3 className="mt-1 font-semibold text-lg">{product.name}</h3>
                  <div className="flex items-center gap-1 mt-2">
                    <Star size={14} className="fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{product.rating}</span>
                    <span className={`text-sm transition-colors duration-300 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>({product.reviews})</span>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold">${product.price}</span>
                      {product.originalPrice && (
                        <span className={`text-sm line-through transition-colors duration-300 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>${product.originalPrice}</span>
                      )}
                    </div>
                    <button
                      onClick={addToCart}
                      className={`p-2.5 rounded-full hover:scale-110 transition-all ${darkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-gray-800'}`}
                    >
                      <ShoppingBag size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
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
              { icon: Star, title: 'Premium Quality', desc: 'Handcrafted with care' },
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
                <li><a href="#" className="hover:text-white transition">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition">Size Guide</a></li>
                <li><a href="#" className="hover:text-white transition">Shipping Info</a></li>
                <li><a href="#" className="hover:text-white transition">Returns</a></li>
                <li><a href="#" className="hover:text-white transition">Contact Us</a></li>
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
    </div>
  );
}
