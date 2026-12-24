import { useEffect, useMemo, useState, type FormEvent } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Bell, Check, ChevronDown, Filter, Heart, Home, Menu,
  Minus, Package, Plus, Search, ShoppingBag, SlidersHorizontal, UserRound, X,
  Truck, ShieldCheck, RotateCcw, MapPin, ClipboardList, Grid2X2
} from "lucide-react";
import { tables, Query, functions, STRIDE_ORDERS_FUNCTION_ID, STRIDE_DATABASE_ID, STRIDE_PRODUCTS_TABLE, STRIDE_CATEGORIES_TABLE } from "./lib/appwrite";

type Product = {
  $id: string; name: string; slug?: string; description?: string; price: number;
  compare_at_price?: number; category?: string; image_urls?: string; sizes?: string;
  colors?: string; stock?: number; featured?: boolean; active?: boolean;
};
type CartLine = { product: Product; quantity: number; size: string; color: string };
type Category = { $id: string; name: string; slug: string; image_url?: string; active?: boolean };

const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value || 0);
const imageFor = (p: Product) => p.image_urls?.split(",")[0]?.trim() || "";

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("stride-theme");
    if (saved) setDark(saved === "dark");
    const savedWish = localStorage.getItem("stride-wishlist");
    if (savedWish) { try { setWishlist(JSON.parse(savedWish)); } catch { localStorage.removeItem("stride-wishlist"); } }
    const savedCart = localStorage.getItem("stride-cart");
    if (savedCart) { try { setCart(JSON.parse(savedCart)); } catch { localStorage.removeItem("stride-cart"); } }
  }, []);
  useEffect(() => { localStorage.setItem("stride-theme", dark ? "dark" : "light"); document.documentElement.classList.toggle("dark", dark); }, [dark]);
  useEffect(() => { localStorage.setItem("stride-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("stride-wishlist", JSON.stringify(wishlist)); }, [wishlist]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [p, c] = await Promise.all([
          tables.listRows({ databaseId: STRIDE_DATABASE_ID, tableId: STRIDE_PRODUCTS_TABLE, queries: [Query.equal("active", true), Query.limit(100)] }),
          tables.listRows({ databaseId: STRIDE_DATABASE_ID, tableId: STRIDE_CATEGORIES_TABLE, queries: [Query.equal("active", true), Query.limit(50)] })
        ]);
        if (alive) { setProducts((p.rows || []) as Product[]); setCategories((c.rows || []) as Category[]); }
      } catch (error) { console.error("STRIDE catalogue could not load", error); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);

  const addToCart = (product: Product, size = "", color = "") => {
    setCart(current => {
      const found = current.find(x => x.product.$id === product.$id && x.size === size && x.color === color);
      return found ? current.map(x => x === found ? { ...x, quantity: x.quantity + 1 } : x) : [...current, { product, quantity: 1, size, color }];
    });
  };
  const updateQuantity = (id: string, size: string, color: string, delta: number) => setCart(current => current.flatMap(x => { if (x.product.$id !== id || x.size !== size || x.color !== color) return [x]; const quantity = x.quantity + delta; return quantity < 1 ? [] : [{ ...x, quantity }]; }));
  const removeFromCart = (id: string, size: string, color: string) => setCart(current => current.filter(x => !(x.product.$id === id && x.size === size && x.color === color)));
  const toggleWish = (id: string) => setWishlist(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]);
  const count = cart.reduce((n, x) => n + x.quantity, 0);

  return (
    <BrowserRouter>
      <div className={`min-h-screen font-sans ${dark ? "bg-[#101810] text-white" : "bg-[#f5f7f2] text-[#17251b]"}`}>
        <StoreHeader dark={dark} setDark={setDark} cartCount={count} />
        <main className="pb-24 md:pb-8">
          <Routes>
            <Route path="/" element={<HomePage products={products} loading={loading} wishlist={wishlist} toggleWish={toggleWish} />} />
            <Route path="/shop" element={<ShopPage products={products} loading={loading} addToCart={addToCart} wishlist={wishlist} toggleWish={toggleWish} />} />
            <Route path="/categories" element={<CategoriesPage categories={categories} products={products} />} />
            <Route path="/category/:slug" element={<ShopPage products={products} loading={loading} addToCart={addToCart} wishlist={wishlist} toggleWish={toggleWish} />} />
            <Route path="/product/:id" element={<ProductPage products={products} addToCart={addToCart} wishlist={wishlist} toggleWish={toggleWish} />} />
            <Route path="/cart" element={<CartPage cart={cart} updateQuantity={updateQuantity} remove={removeFromCart} />} />
            <Route path="/checkout" element={<CheckoutPage cart={cart} clearCart={() => setCart([])} />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/wishlist" element={<WishlistPage products={products.filter(p => wishlist.includes(p.$id))} toggleWish={toggleWish} />} />
            <Route path="/track-order" element={<TrackPage />} />
          </Routes>
        </main>
        <StoreFooter />
        <MobileNav count={count} />
      </div>
    </BrowserRouter>
  );
}

function StoreHeader({ dark, setDark, cartCount }: { dark: boolean; setDark: (v: boolean) => void; cartCount: number }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  return <header className={`sticky top-0 z-40 border-b backdrop-blur-xl ${dark ? "bg-[#101810]/90 border-white/10" : "bg-white/90 border-[#e5ebe1]"}`}>
    <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6">
      <Link to="/" className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#087443] text-white font-black">S</span><span className="text-xl font-extrabold tracking-[.13em]">STRIDE</span></Link>
      <nav className="hidden items-center gap-8 md:flex">
        {[[ "/", "Home"], ["/shop", "Shop"], ["/categories", "Categories"], ["/track-order", "Track order"]].map(([to, label]) => <Link key={to} to={to} className={`text-sm font-semibold ${location.pathname === to ? "text-[#087443]" : "opacity-70 hover:opacity-100"}`}>{label}</Link>)}
      </nav>
      <div className="flex items-center gap-1.5">
        <button aria-label="Search" onClick={() => setSearchOpen(v => !v)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/5"><Search size={19}/></button>
        <button aria-label="Wishlist" onClick={() => navigate("/wishlist")} className="hidden h-10 w-10 place-items-center rounded-full hover:bg-black/5 sm:grid"><Heart size={19}/></button>
        <button aria-label="Profile" onClick={() => navigate("/profile")} className="hidden h-10 w-10 place-items-center rounded-full hover:bg-black/5 sm:grid"><UserRound size={19}/></button>
        <button aria-label="Cart" onClick={() => navigate("/cart")} className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-black/5"><ShoppingBag size={19}/>{cartCount > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#087443] px-1 text-[10px] text-white">{cartCount}</span>}</button>
        <button aria-label="Toggle theme" onClick={() => setDark(!dark)} className="ml-1 rounded-full border border-current/10 px-3 py-2 text-xs font-semibold">{dark ? "Light" : "Dark"}</button>
      </div>
    </div>
    <AnimatePresence>{searchOpen && <motion.form initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} onSubmit={e => {e.preventDefault(); navigate("/shop?q="+encodeURIComponent(search)); setSearchOpen(false);}} className="overflow-hidden border-t border-black/5 px-4 py-3"><div className="mx-auto flex max-w-3xl gap-2"><input autoFocus value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search footwear…" className="min-w-0 flex-1 rounded-full bg-black/5 px-5 py-3 text-sm outline-none"/><button className="rounded-full bg-[#087443] px-6 text-sm font-semibold text-white">Search</button></div></motion.form>}</AnimatePresence>
  </header>;
}

function MobileNav({ count }: { count: number }) {
  const location = useLocation();
  const links = [{to:"/",label:"Home",icon:Home},{to:"/shop",label:"Shop",icon:ShoppingBag},{to:"/categories",label:"Categories",icon:Grid2X2},{to:"/profile",label:"Profile",icon:UserRound},{to:"/cart",label:"Cart",icon:ShoppingBag}];
  return <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#e2e9df] bg-white/95 px-2 py-2 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden">{links.map(x=><Link key={x.to} to={x.to} className={`relative flex flex-col items-center gap-1 py-1 text-[10px] font-semibold ${location.pathname===x.to?"text-[#087443]":"text-[#718075"}`}><x.icon size={20}/>{x.label}{x.to==="/cart"&&count>0&&<span className="absolute right-5 top-0 h-4 min-w-4 rounded-full bg-[#087443] px-1 text-center text-[9px] text-white">{count}</span>}</Link>)}</nav>;
}

function StoreFooter() {
  return <footer className="mt-16 bg-[#12271b] py-12 text-white"><div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4"><div><div className="text-xl font-black tracking-[.15em]">STRIDE</div><p className="mt-3 max-w-xs text-sm leading-6 text-white/60">Move with confidence. Discover footwear made for every part of your journey.</p></div><div><h4 className="font-bold">Explore</h4><div className="mt-3 grid gap-2 text-sm text-white/65"><Link to="/shop">Shop all</Link><Link to="/categories">Categories</Link><Link to="/wishlist">Wishlist</Link></div></div><div><h4 className="font-bold">Your order</h4><div className="mt-3 grid gap-2 text-sm text-white/65"><Link to="/cart">Shopping cart</Link><Link to="/checkout">Checkout</Link><Link to="/track-order">Track order</Link></div></div><div><h4 className="font-bold">Customer care</h4><p className="mt-3 text-sm leading-6 text-white/65">Questions about sizing, delivery or an order? Our store team will be happy to help.</p></div></div><div className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-4 pt-6 text-xs text-white/40 sm:px-6">© 2026 STRIDE. All rights reserved.</div></footer>;
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <div className="mb-8"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[#087443]">{eyebrow}</p><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>{description&&<p className="mt-2 max-w-xl text-sm leading-6 opacity-60">{description}</p>}</div>;
}

function ProductCard({ product, wished, toggleWish }: { product: Product; wished: boolean; toggleWish: (id:string)=>void }) {
  return <article className="group min-w-0"><div className="relative overflow-hidden rounded-[22px] bg-[#e7eee2]"><Link to={`/product/${product.$id}`} className="block aspect-[4/4.6]">{imageFor(product)?<img src={imageFor(product)} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>:<div className="grid h-full place-items-center text-[#81917f]"><Package size={42}/></div>}</Link><button aria-label="Toggle wishlist" onClick={()=>toggleWish(product.$id)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-[#153522] shadow-sm"><Heart size={17} fill={wished?"#087443":"none"} className={wished?"text-[#087443]":""}/></button>{product.featured&&<span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#087443]">Featured</span>}</div><Link to={`/product/${product.$id}`} className="mt-3 block"><h3 className="font-semibold">{product.name}</h3><div className="mt-1 flex items-center gap-2"><span className="font-bold">{money(product.price)}</span>{product.compare_at_price&&<span className="text-xs opacity-40 line-through">{money(product.compare_at_price)}</span>}</div></Link></article>;
}

function HomePage({ products, loading, wishlist, toggleWish }: { products:Product[]; loading:boolean; wishlist:string[]; toggleWish:(id:string)=>void }) {
  const featured = products.filter(p=>p.featured).slice(0,4);
  const shown = featured.length ? featured : products.slice(0,4);
  return <div>
    <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-8"><div className="overflow-hidden rounded-[30px] bg-[#dfe9d9]"><div className="grid items-center gap-6 px-6 py-9 sm:px-12 sm:py-14 lg:grid-cols-[1fr_.9fr]"><div><span className="inline-flex rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-bold tracking-[.18em] text-[#087443]">THE NEW SEASON EDIT</span><h1 className="mt-5 max-w-xl text-4xl font-black leading-[1.08] tracking-tight text-[#173321] sm:text-6xl">Find your stride.<br/><span className="text-[#087443]">Own every step.</span></h1><p className="mt-4 max-w-md text-sm leading-6 text-[#536b59] sm:text-base">Everyday essentials and standout footwear, selected for comfort, quality and confidence.</p><div className="mt-7 flex flex-wrap gap-3"><Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-[#087443] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#087443]/15">Shop collection <ArrowRight size={16}/></Link><Link to="/categories" className="rounded-full border border-[#9db39e] px-6 py-3.5 text-sm font-bold text-[#244a31]">Browse categories</Link></div><div className="mt-8 flex gap-7 text-xs text-[#617565]"><span><b className="block text-xl text-[#173321]">New</b> arrivals</span><span><b className="block text-xl text-[#173321]">Easy</b> shopping</span><span><b className="block text-xl text-[#173321]">Your</b> style</span></div></div><div className="relative mx-auto w-full max-w-md"><div className="aspect-square overflow-hidden rounded-[26px] bg-[#c8d8c1]">{shown[0]&&imageFor(shown[0])?<img src={imageFor(shown[0])} alt={shown[0].name} className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-[#829780]"><ShoppingBag size={76} strokeWidth={1}/></div>}</div><div className="absolute -bottom-3 -left-3 rounded-2xl bg-white px-4 py-3 shadow-xl"><p className="text-[10px] uppercase tracking-widest text-[#829080]">Explore the collection</p><p className="font-bold text-[#173321]">Made to move</p></div></div></div></div></section>
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6"><div className="mb-6 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#087443]">Discover</p><h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Shop by category</h2></div><Link to="/categories" className="text-sm font-bold text-[#087443]">View all <ArrowRight className="ml-1 inline" size={15}/></Link></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{["Sneakers","Casual","Sports","Formal"].map((c,i)=><Link key={c} to={`/category/${c.toLowerCase()}`} className="rounded-2xl bg-[#e6eee2] p-5 text-[#23432c] transition hover:-translate-y-1"><span className="text-[10px] font-bold uppercase tracking-widest text-[#6e8b70]">0{i+1}</span><h3 className="mt-6 text-lg font-bold">{c}</h3><span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold">Explore <ArrowRight size={13}/></span></Link>)}</div></section>
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6"><div className="mb-6 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#087443]">Picked for you</p><h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Featured collection</h2></div><Link to="/shop" className="text-sm font-bold text-[#087443]">Shop all <ArrowRight className="ml-1 inline" size={15}/></Link></div>{loading?<div className="py-16 text-center text-sm opacity-50">Loading collection…</div>:shown.length?<div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">{shown.map(p=><ProductCard key={p.$id} product={p} wished={wishlist.includes(p.$id)} toggleWish={toggleWish}/>)}</div>:<EmptyState title="Your collection is being prepared" body="Products added by the store owner will appear here." action="/shop" label="Explore shop"/>}</section>
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><div className="grid gap-3 sm:grid-cols-3">{[{icon:Truck,title:"Delivery options",body:"Delivery details shown before you place an order."},{icon:ShieldCheck,title:"Shop with confidence",body:"Your order information stays connected to your order."},{icon:RotateCcw,title:"Customer support",body:"Help is available if you need assistance."}].map(x=><div key={x.title} className="flex gap-4 rounded-2xl bg-white p-5"><x.icon className="shrink-0 text-[#087443]" size={22}/><div><h3 className="text-sm font-bold">{x.title}</h3><p className="mt-1 text-xs leading-5 opacity-55">{x.body}</p></div></div>)}</div></section>
  </div>;
}

function ShopPage({ products, loading, addToCart, wishlist, toggleWish }: {products:Product[];loading:boolean;addToCart:(p:Product,s?:string,c?:string)=>void;wishlist:string[];toggleWish:(id:string)=>void}) {
  const {slug}=useParams(); const location=useLocation(); const [search,setSearch]=useState(new URLSearchParams(location.search).get("q")||""); const [sort,setSort]=useState("featured");
  const filtered=useMemo(()=>products.filter(p=>(!slug||p.category?.toLowerCase()===slug.toLowerCase()||slug==="all")&&(`${p.name} ${p.description} ${p.category}`.toLowerCase().includes(search.toLowerCase()))),[products,slug,search]);
  const sorted=[...filtered].sort((a,b)=>sort==="low"?a.price-b.price:sort==="high"?b.price-a.price:sort==="name"?a.name.localeCompare(b.name):(Number(b.featured)-Number(a.featured)));
  return <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6"><PageIntro eyebrow="The collection" title={slug?slug.charAt(0).toUpperCase()+slug.slice(1):"Shop all"} description="Browse the collection and find the pair that fits your style."/><div className="mb-6 flex flex-col gap-3 sm:flex-row"><div className="flex flex-1 items-center gap-2 rounded-full bg-white px-4 py-3"><Search size={17} className="opacity-40"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products…" className="w-full bg-transparent text-sm outline-none"/></div><div className="flex items-center gap-2 rounded-full bg-white px-4 py-3"><SlidersHorizontal size={16} className="opacity-50"/><select value={sort} onChange={e=>setSort(e.target.value)} className="bg-transparent text-sm outline-none"><option value="featured">Featured first</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name</option></select></div></div>{loading?<div className="py-16 text-center opacity-50">Loading products…</div>:sorted.length?<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 sm:gap-6">{sorted.map(p=><ProductCard key={p.$id} product={p} wished={wishlist.includes(p.$id)} toggleWish={toggleWish}/>)}</div>:<EmptyState title="No products found" body="Try another search or check back when new products are added." action="/categories" label="Browse categories"/>}</section>;
}

function CategoriesPage({categories,products}:{categories:Category[];products:Product[]}) {
  return <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
    <PageIntro eyebrow="Explore" title="Categories" description="Find exactly what you're looking for."/>
    {categories.length ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{categories.map(c=>{const p=products.find(x=>x.category?.toLowerCase()===c.name.toLowerCase());return <Link key={c.$id} to={`/category/${c.slug}`} className="group overflow-hidden rounded-3xl bg-[#e4ecdf]"><div className="aspect-[4/3] bg-[#d2dfcd]">{c.image_url?<img src={c.image_url} alt={c.name} className="h-full w-full object-cover"/>:p&&imageFor(p)?<img src={imageFor(p)} alt={c.name} className="h-full w-full object-cover transition group-hover:scale-105"/>:<div className="grid h-full place-items-center text-[#829780]"><Grid2X2 size={35}/></div>}</div><div className="flex items-center justify-between p-4 text-[#193a25]"><div><h3 className="font-bold">{c.name}</h3><p className="mt-1 text-xs opacity-60">{products.filter(x=>x.category?.toLowerCase()===c.name.toLowerCase()).length} products</p></div><ArrowRight size={18}/></div></Link>})}</div> : <EmptyState title="Categories will appear here" body="The store owner has not added any categories yet." action="/shop" label="Browse products"/>}
  </section>;
}
function ProductPage({products,addToCart,wishlist,toggleWish}:{products:Product[];addToCart:(p:Product,s?:string,c?:string)=>void;wishlist:string[];toggleWish:(id:string)=>void}) {
  const {id}=useParams(); const navigate=useNavigate(); const p=products.find(x=>x.$id===id); const [size,setSize]=useState(""); const [color,setColor]=useState(""); const [added,setAdded]=useState(false);
  if(!p) return <section className="mx-auto max-w-4xl px-4 py-20 text-center"><PageIntro eyebrow="Product" title="Product not found"/><Link to="/shop" className="rounded-full bg-[#087443] px-6 py-3 text-white">Back to shop</Link></section>;
  const sizes=p.sizes?.split(",").map(x=>x.trim()).filter(Boolean)||[];
  const colors=p.colors?.split(",").map(x=>x.trim()).filter(Boolean)||[];
  const selectedSize=sizes.includes(size)?size:(sizes[0]||"");
  const selectedColor=colors.includes(color)?color:(colors[0]||"");
  return <section className="mx-auto max-w-6xl px-4 py-7 sm:px-6"><button onClick={()=>navigate(-1)} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold opacity-60"><ArrowLeft size={16}/> Back</button><div className="grid gap-7 md:grid-cols-2"><div className="overflow-hidden rounded-[28px] bg-[#e4ecdf]">{imageFor(p)?<img src={imageFor(p)} alt={p.name} className="aspect-square w-full object-cover"/>:<div className="grid aspect-square place-items-center text-[#829780]"><Package size={60}/></div>}</div><div className="py-2"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#087443]">{p.category||"Collection"}</p><h1 className="mt-2 text-3xl font-extrabold">{p.name}</h1></div><button onClick={()=>toggleWish(p.$id)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white"><Heart size={19} fill={wishlist.includes(p.$id)?"#087443":"none"} className={wishlist.includes(p.$id)?"text-[#087443]":""}/></button></div><p className="mt-4 text-2xl font-extrabold">{money(p.price)}</p>{p.compare_at_price&&<p className="text-sm opacity-45 line-through">{money(p.compare_at_price)}</p>}<p className="mt-5 text-sm leading-7 opacity-65">{p.description||"Product details have not been provided yet."}</p><div className="mt-7"><div className="mb-3 flex justify-between"><h3 className="text-sm font-bold">Select size</h3><button className="text-xs font-semibold text-[#087443]">Size guide</button></div>{sizes.length?<div className="flex flex-wrap gap-2">{sizes.map(s=><button key={s} onClick={()=>setSize(s)} className={`h-10 min-w-10 rounded-full border px-3 text-xs font-bold ${selectedSize===s?"border-[#087443] bg-[#087443] text-white":"border-black/10 bg-white"}`}>{s}</button>)}</div>:<p className="text-xs text-amber-700">Sizes have not been configured for this product yet.</p>}</div>{colors.length>0&&<div className="mt-6"><h3 className="mb-3 text-sm font-bold">Colour</h3><div className="flex flex-wrap gap-2">{colors.map(c=><button key={c} onClick={()=>setColor(c)} className={`rounded-full border px-4 py-2 text-xs font-semibold ${selectedColor===c?"border-[#087443] bg-[#e4ecdf] text-[#087443]":"border-black/10 bg-white"}`}>{c}</button>)}</div></div>}<div className="mt-8 grid gap-3 sm:grid-cols-2"><button onClick={()=>{addToCart(p,selectedSize,selectedColor);setAdded(true);}} disabled={!selectedSize} className="rounded-full bg-[#dfe9d9] px-6 py-4 text-sm font-bold text-[#173b25] disabled:opacity-40">{added?"Added to cart ✓":"Add to cart"}</button><button onClick={()=>{addToCart(p,selectedSize,selectedColor);navigate("/cart");}} disabled={!selectedSize} className="rounded-full bg-[#087443] px-6 py-4 text-sm font-bold text-white disabled:opacity-40">Buy now</button></div><div className="mt-7 grid grid-cols-2 gap-3 text-xs opacity-60"><span className="flex items-center gap-2"><Truck size={16}/> Delivery details at checkout</span><span className="flex items-center gap-2"><RotateCcw size={16}/> Returns support</span></div></div></div></section>;
}

function CartPage({cart,updateQuantity,remove}:{cart:CartLine[];updateQuantity:(id:string,s:string,c:string,d:number)=>void;remove:(id:string,s:string,c:string)=>void}) {
  const subtotal=cart.reduce((n,x)=>n+x.product.price*x.quantity,0);
  return <section className="mx-auto max-w-5xl px-4 py-9 sm:px-6"><PageIntro eyebrow="Your bag" title="Shopping cart" description="Review your selections before continuing to checkout."/><div className="grid gap-6 lg:grid-cols-[1fr_340px]"><div className="space-y-3">{cart.length?cart.map(x=><div key={x.product.$id+x.size+x.color} className="flex gap-4 rounded-3xl bg-white p-3 sm:p-4"><div className="h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#e4ecdf]">{imageFor(x.product)&&<img src={imageFor(x.product)} alt={x.product.name} className="h-full w-full object-cover"/>}</div><div className="min-w-0 flex-1 py-1"><div className="flex justify-between gap-2"><div><h3 className="font-bold">{x.product.name}</h3><p className="mt-1 text-xs opacity-55">Size {x.size} · {x.color}</p></div><button onClick={()=>remove(x.product.$id,x.size,x.color)} aria-label="Remove item" className="text-xs opacity-45">Remove</button></div><div className="mt-4 flex items-center justify-between"><span className="font-bold">{money(x.product.price*x.quantity)}</span><div className="flex items-center gap-3 rounded-full bg-[#f0f4ed] px-2 py-1"><button onClick={()=>updateQuantity(x.product.$id,x.size,x.color,-1)}><Minus size={14}/></button><span className="text-xs font-bold">{x.quantity}</span><button onClick={()=>updateQuantity(x.product.$id,x.size,x.color,1)}><Plus size={14}/></button></div></div></div></div>):<EmptyState title="Your cart is empty" body="Browse the collection and add something you love." action="/shop" label="Start shopping"/>}</div><aside className="h-fit rounded-3xl bg-white p-6"><h2 className="text-lg font-extrabold">Order summary</h2><div className="mt-5 flex justify-between text-sm"><span className="opacity-55">Subtotal</span><b>{money(subtotal)}</b></div><div className="mt-3 flex justify-between text-sm"><span className="opacity-55">Delivery</span><span className="text-xs opacity-55">Calculated next</span></div><div className="my-5 border-t border-black/10"/><div className="flex justify-between"><b>Total</b><b className="text-lg">{money(subtotal)}</b></div><Link to={cart.length?"/checkout":"/shop"} className={`mt-6 block rounded-full px-5 py-4 text-center text-sm font-bold text-white ${cart.length?"bg-[#087443]":"bg-[#9aaa9c]"}`}>Continue to checkout</Link><p className="mt-3 text-center text-[11px] opacity-45">No payment is taken at this stage.</p></aside></div></section>;
}

function CheckoutPage({cart,clearCart}:{cart:CartLine[];clearCart:()=>void}) {
  const [details,setDetails]=useState({name:"",email:"",phone:"",address:"",city:"",state:""});
  const [paymentMethod,setPaymentMethod]=useState("demo");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [placed,setPlaced]=useState<any>(null);
  const subtotal=cart.reduce((n,x)=>n+x.product.price*x.quantity,0);
  const change=(key:string,value:string)=>setDetails(d=>({...d,[key]:value}));
  const submit=async(e:FormEvent)=>{
    e.preventDefault(); setBusy(true); setError("");
    try {
      const execution=await functions.createExecution({
        functionId:STRIDE_ORDERS_FUNCTION_ID,
        body:JSON.stringify({customer:details,items:cart.map(x=>({productId:x.product.$id,quantity:x.quantity,size:x.size,color:x.color})),paymentMethod}),
        async:false,
        method:"POST",
        path:"/orders"
      });
      const payload=JSON.parse(execution.responseBody||"{}");
      if(execution.statusCode<200||execution.statusCode>=300||!payload.success) throw new Error(payload.error||"We could not place your order. Please try again.");
      setPlaced(payload.order); clearCart();
    } catch(err:any) { setError(err?.message||"Checkout is temporarily unavailable."); }
    finally { setBusy(false); }
  };
  if(placed)return <section className="mx-auto max-w-xl px-4 py-20 text-center">
    <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#dfe9d9] text-[#087443]"><Check size={30}/></div>
    <p className="mt-5 text-xs font-bold uppercase tracking-[.2em] text-[#087443]">Order confirmed</p>
    <h1 className="mt-2 text-3xl font-extrabold">Thank you for shopping with STRIDE</h1>
    <p className="mt-3 text-sm leading-6 opacity-60">Your order has been saved. Payment is in demo mode and no money has been collected.</p>
    <div className="mt-7 rounded-3xl bg-white p-6 text-left">
      <p className="text-xs opacity-50">Your order reference</p><p className="mt-1 text-2xl font-black">{placed.orderNumber}</p>
      <div className="mt-5 flex justify-between text-sm"><span>Order total</span><b>{money(placed.total)}</b></div>
      <div className="mt-2 flex justify-between text-sm"><span>Payment status</span><b className="text-amber-600">Pending (demo)</b></div>
      <div className="mt-2 flex justify-between text-sm"><span>Order status</span><b>{placed.orderStatus}</b></div>
    </div>
    <Link to="/track-order" className="mt-6 inline-flex rounded-full bg-[#087443] px-7 py-3.5 text-sm font-bold text-white">Track your order</Link>
  </section>;
  return <section className="mx-auto max-w-5xl px-4 py-9 sm:px-6">
    <PageIntro eyebrow="Almost there" title="Guest checkout" description="No account required. Add your delivery details and place your order."/>
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <form onSubmit={submit} className="rounded-3xl bg-white p-5 sm:p-7">
        <h2 className="mb-5 text-lg font-extrabold">Delivery information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {([["name","Full name"],["phone","Phone number"],["email","Email address"],["city","City"],["state","State"]] as const).map(([key,label])=><label key={key} className="grid gap-2 text-xs font-semibold">{label}<input required={key!=="email"} type={key==="email"?"email":"text"} value={details[key]} onChange={e=>change(key,e.target.value)} className="rounded-xl border border-black/10 bg-[#f8faf6] px-4 py-3 text-sm outline-none focus:border-[#087443]"/></label>)}
          <label className="grid gap-2 text-xs font-semibold sm:col-span-2">Delivery address<textarea required rows={3} value={details.address} onChange={e=>change("address",e.target.value)} className="rounded-xl border border-black/10 bg-[#f8faf6] px-4 py-3 text-sm outline-none focus:border-[#087443]"/></label>
        </div>
        <h2 className="mb-3 mt-7 text-lg font-extrabold">Payment</h2>
        <div className="rounded-2xl border border-[#b7d0b8] bg-[#f3f8ef] p-4">
          <label className="flex cursor-pointer items-start gap-3"><input type="radio" name="payment" checked={paymentMethod==="demo"} onChange={()=>setPaymentMethod("demo")} className="mt-1 accent-[#087443]"/><span><b className="text-sm">Demo payment workflow</b><span className="mt-1 block text-xs leading-5 opacity-60">Payment is not connected yet. This will create an order with payment marked as pending. No charge will be made.</span></span></label>
        </div>
        {error&&<p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        <button disabled={!cart.length||busy} className="mt-6 w-full rounded-full bg-[#087443] px-6 py-4 text-sm font-bold text-white disabled:opacity-40">{busy?"Placing order…":"Place order"}</button>
      </form>
      <aside className="h-fit rounded-3xl bg-white p-6"><h2 className="font-extrabold">Your order</h2>
        {cart.map(x=><div key={x.product.$id+x.size+x.color} className="mt-4 flex justify-between gap-3 text-sm"><span className="min-w-0">{x.product.name} × {x.quantity}<small className="block opacity-50">Size {x.size} · {x.color}</small></span><b className="shrink-0">{money(x.product.price*x.quantity)}</b></div>)}
        <div className="my-5 border-t border-black/10"/><div className="flex justify-between font-bold"><span>Subtotal</span><span>{money(subtotal)}</span></div><p className="mt-2 text-xs opacity-50">Delivery fee is confirmed by the store during order processing.</p>
      </aside>
    </div>
  </section>;
}

function ProfilePage() {
  const [email,setEmail]=useState(""); const [name,setName]=useState("");
  return <section className="mx-auto max-w-3xl px-4 py-9 sm:px-6"><PageIntro eyebrow="Your account" title="Profile" description="Manage your customer details and keep track of your shopping activity."/><div className="rounded-3xl bg-white p-6"><div className="flex items-center gap-4"><div className="grid h-16 w-16 place-items-center rounded-full bg-[#dfe9d9] text-[#087443]"><UserRound size={28}/></div><div><h2 className="font-bold">Welcome to STRIDE</h2><p className="text-xs opacity-50">Customer profile</p></div></div><div className="mt-7 grid gap-4"><label className="grid gap-2 text-xs font-semibold">Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" className="rounded-xl bg-[#f5f7f2] px-4 py-3 text-sm outline-none"/></label><label className="grid gap-2 text-xs font-semibold">Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="rounded-xl bg-[#f5f7f2] px-4 py-3 text-sm outline-none"/></label><p className="text-xs leading-5 opacity-50">Customer accounts and sign-in will be connected to Appwrite in the account phase.</p><Link to="/track-order" className="flex items-center justify-between rounded-xl bg-[#edf4e9] p-4 text-sm font-bold text-[#234b30]">My orders <ArrowRight size={17}/></Link><Link to="/wishlist" className="flex items-center justify-between rounded-xl bg-[#edf4e9] p-4 text-sm font-bold text-[#234b30]">My wishlist <Heart size={17}/></Link></div></div></section>;
}

function WishlistPage({products,toggleWish}:{products:Product[];toggleWish:(id:string)=>void}) {
  return <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6"><PageIntro eyebrow="Saved items" title="Your wishlist"/>{products.length?<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{products.map(p=><div key={p.$id}><ProductCard product={p} wished toggleWish={toggleWish}/><button onClick={()=>toggleWish(p.$id)} className="mt-2 text-xs font-bold text-[#087443]">Remove from wishlist</button></div>)}</div>:<EmptyState title="Nothing saved yet" body="Tap the heart on a product to save it here." action="/shop" label="Explore products"/>}</section>;
}

function TrackPage() {
  const [reference,setReference]=useState(""); const [phone,setPhone]=useState("");
  const [found,setFound]=useState<any>(null); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const search=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setFound(null);setError("");
    try {
      const path="/track?orderNumber="+encodeURIComponent(reference.trim())+"&phone="+encodeURIComponent(phone.trim());
      const execution=await functions.createExecution({functionId:STRIDE_ORDERS_FUNCTION_ID,body:"",async:false,method:"GET",path});
      const payload=JSON.parse(execution.responseBody||"{}");
      if(execution.statusCode<200||execution.statusCode>=300||!payload.success) throw new Error(payload.error||"Order not found.");
      setFound(payload.order);
    } catch(err:any) {setError(err?.message||"We couldn't find an order matching those details.");}
    finally {setBusy(false);}
  };
  return <section className="mx-auto max-w-3xl px-4 py-9 sm:px-6">
    <PageIntro eyebrow="Order updates" title="Track your order" description="Enter your order reference and the phone number used at checkout. No account is required."/>
    <form onSubmit={search} className="grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-[1fr_1fr_auto]">
      <input required value={reference} onChange={e=>setReference(e.target.value)} placeholder="Order reference (STR-…)" className="min-w-0 rounded-full bg-[#f4f7f1] px-5 py-3 text-sm outline-none"/>
      <input required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Checkout phone number" className="min-w-0 rounded-full bg-[#f4f7f1] px-5 py-3 text-sm outline-none"/>
      <button disabled={busy} className="rounded-full bg-[#087443] px-7 py-3 text-sm font-bold text-white disabled:opacity-50">{busy?"Checking…":"Track order"}</button>
    </form>
    {error&&<p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    {found&&<div className="mt-5 rounded-3xl bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs opacity-50">Order reference</p><h2 className="text-xl font-extrabold">{found.orderNumber}</h2></div><span className="rounded-full bg-[#e4f0e2] px-3 py-1 text-xs font-bold text-[#087443]">{found.orderStatus}</span></div>
      <p className="mt-3 text-sm opacity-55">Placed {new Date(found.createdAt).toLocaleString()}</p>
      <div className="mt-5 border-t border-black/10 pt-4">{(found.items||[]).map((x:any)=><div key={x.product_id} className="flex justify-between py-2 text-sm"><span>{x.name} × {x.quantity}<small className="block opacity-50">Size {x.size} · {x.color}</small></span><b>{money(x.line_total)}</b></div>)}</div>
      <div className="mt-4 border-t border-black/10 pt-4 text-sm"><div className="flex justify-between"><span>Subtotal</span><b>{money(found.subtotal)}</b></div><div className="mt-2 flex justify-between"><span>Delivery</span><b>{money(found.deliveryFee)}</b></div><div className="mt-3 flex justify-between text-base font-extrabold"><span>Total</span><span>{money(found.total)}</span></div></div>
      <div className="mt-5 rounded-2xl bg-[#f2f7ef] p-4 text-xs leading-5"><b>Payment:</b> {found.paymentStatus} (demo). {found.trackingNote}</div>
    </div>}
  </section>;
}

function EmptyState({title,body,action,label}:{title:string;body:string;action:string;label:string}) {
  return <div className="rounded-3xl border border-dashed border-[#cbd8c8] bg-white/70 px-6 py-14 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#e7efe2] text-[#087443]"><ShoppingBag size={23}/></div><h3 className="mt-4 text-lg font-extrabold">{title}</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 opacity-55">{body}</p><Link to={action} className="mt-6 inline-flex rounded-full bg-[#087443] px-6 py-3 text-sm font-bold text-white">{label}</Link></div>;
}

export default App;
