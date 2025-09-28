"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { fetchAllShoes, fetchShoeDetails, Shoe } from "@/lib/api";



export default function LandingPage() {
  const [products, setProducts] = useState<Shoe[]>([]);
  const [activeProduct, setActiveProduct] = useState<Shoe | null>(null);
  const [productDetails, setProductDetails] = useState<Shoe | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchRank, setSearchRank] = useState<number | null>(null);
  const [topSearches, setTopSearches] = useState<{ term: string; cnt: number }[]>([]);
  const [hoveredProduct, setHoveredProduct] = useState<number | null>(null);
  
  const heroRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    async function loadProducts() {
      const data = await fetchAllShoes();
      setProducts(data);
      if (data.length > 0) setActiveProduct(data[0]);
    }
    loadProducts();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        const scrollTop = window.scrollY;
        const heroHeight = heroRef.current.offsetHeight;
        const progress = Math.min(scrollTop / (heroHeight * 0.5), 1);
        setScrollProgress(progress);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleProductClick = async (id: number) => {
    const data = await fetchShoeDetails(id);
    setProductDetails(data);
    setModalOpen(true);
  };

  const parseSearch = (term: string) => {
    const t = term.trim().toLowerCase();

    if (/^<\s*\d+/.test(t) || t.includes("ต่ำกว่า")) {
      const num = parseInt(t.replace(/[^0-9]/g, ""), 10);
      return { type: "lt", value: num };
    }
    if (/^>\s*\d+/.test(t) || t.includes("มากกว่า")) {
      const num = parseInt(t.replace(/[^0-9]/g, ""), 10);
      return { type: "gt", value: num };
    }
    if (/^\d+$/.test(t)) {
      return { type: "eq", value: parseInt(t, 10) };
    }
    return { type: "text", value: t };
  };

  const filteredProducts = products.filter((product) => {
    if (!searchQuery) return true;
    const parsed = parseSearch(searchQuery);

    if (parsed.type === "lt") return product.price < parsed.value;
    if (parsed.type === "gt") return product.price > parsed.value;
    if (parsed.type === "eq") return product.price === parsed.value;
    return product.title.toLowerCase().includes(parsed.value) || product.category.toLowerCase().includes(parsed.value);
  });

  const performSearch = async () => {
    const term = searchTerm.trim();
    if (!term) {
      setSearchQuery("");
      setSearchRank(null);
      setTopSearches([]);
      return;
    }

    setSearchQuery(term);

    const parsed = parseSearch(term);
    const results = filteredProducts;

    try {
      await fetch("/api/search/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ term, parsedType: parsed.type, resultsCount: results.length }),
      });

      const topRes = await fetch("/api/search/top?limit=10");
      const topJson = await topRes.json();
      setTopSearches(Array.isArray(topJson) ? topJson : []);

      const rankRes = await fetch("/api/search/rank?term=" + encodeURIComponent(term));
      const rankJson = await rankRes.json();
      setSearchRank(rankJson?.rank ?? null);
    } catch (err) {
      console.error("Search API error:", err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setSearchTerm(v);

    if (v.trim() === "") {
      setSearchQuery("");
      setSearchRank(null);
      setTopSearches([]);
    }
  };
  

  if (!activeProduct) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        darkMode
          ? "bg-gradient-to-br from-[#0a081d] via-[#1a163f] to-[#0f0c29] text-white"
          : "bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100 text-gray-900"
      }`}
    >
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`absolute rounded-full opacity-10 ${
              darkMode ? "bg-pink-500" : "bg-blue-400"
            }`}
            style={{
              width: `${100 + i * 100}px`,
              height: `${100 + i * 100}px`,
              top: `${20 + i * 10}%`,
              left: `${i * 20}%`,
              animation: `float${i % 2 ? "Reverse" : ""} 20s infinite ease-in-out`,
              animationDelay: `${i * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Navbar with scroll effect */}
      <nav
        className={`fixed top-0 w-full z-50 px-6 md:px-10 py-4 flex justify-between items-center transition-all duration-300 ${
          scrollProgress > 0.1
            ? darkMode
              ? "bg-black/90 backdrop-blur-md shadow-lg"
              : "bg-white/90 backdrop-blur-md shadow-lg"
            : "bg-transparent"
        }`}
      >
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-widest bg-gradient-to-r from-pink-400 to-yellow-300 bg-clip-text text-transparent">
          KickZ
        </h1>
        <ul className="hidden md:flex space-x-8 font-medium">
          {["Home", "Catalog", "Team"].map((item) => (
            <li key={item}>
              <a
                href={`#${item.toLowerCase()}`}
                className={`hover:text-pink-400 transition duration-300 relative after:content-[''] after:block after:w-0 after:h-[2px] after:bg-pink-400 after:transition-all after:duration-300 hover:after:w-full ${
                  darkMode ? "text-white" : "text-gray-800"
                }`}
              >
                {item}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center space-x-3">
          <div className="relative hidden md:flex items-center">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={handleInputChange}
              onKeyDown={(e) => e.key === "Enter" && performSearch()}
              className={`px-4 py-2 rounded-full w-48 lg:w-64 transition-all focus:outline-none focus:ring-2 focus:ring-pink-400 ${
                darkMode
                  ? "bg-white/10 text-white placeholder-white/70"
                  : "bg-gray-200 text-gray-900 placeholder-gray-500"
              }`}
            />
            <button
              onClick={performSearch}
              className="absolute right-1 p-1.5 rounded-full bg-pink-500 hover:bg-pink-600 transition text-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-full transition ml-2 ${
              darkMode
                ? "bg-white/10 hover:bg-white/20"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            {darkMode ? "🌙" : "☀️"}
          </button>
        </div>
      </nav>

      {/* Hero Section with Parallax */}
      <section 
        ref={heroRef}
        className="relative flex flex-col md:flex-row items-center justify-center min-h-screen px-6 md:px-20 pt-16 overflow-hidden"
      >
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.2'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            transform: `translateY(${scrollProgress * 50}px)`,
          }}
        />
        
        <div className="space-y-8 z-10 text-center md:text-left max-w-lg">
          <h2 className="text-5xl md:text-7xl font-extrabold leading-tight">
            <span className="bg-gradient-to-r from-pink-400 via-orange-400 to-yellow-300 text-transparent bg-clip-text drop-shadow-lg block">
              Step Into
            </span>
            <span className="bg-gradient-to-r from-yellow-300 via-orange-400 to-pink-400 text-transparent bg-clip-text drop-shadow-lg block mt-2">
              the Future
            </span>
          </h2>
          <p className="max-w-lg text-lg opacity-80 mx-auto md:mx-0">
            Discover premium products that blend performance, style, and
            innovation. Only at KickZ.
          </p>
          <div className="flex justify-center md:justify-start">
            {/* <button className="px-8 py-4 rounded-full bg-gradient-to-r from-pink-500 to-yellow-400 shadow-lg hover:shadow-pink-500/40 text-lg font-bold transition-all duration-300 hover:scale-105 group relative overflow-hidden">
              <span className="relative z-10">Shop Now →</span>
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button> */}
          </div>
        </div>
        
        <div className="relative flex justify-center items-center z-10 mt-10 md:mt-0 md:ml-10">
          <div 
            className="absolute w-[360px] h-[360px] bg-pink-500 blur-[140px] opacity-40 rounded-full"
            style={{ transform: `translateY(${scrollProgress * -30}px)` }}
          />
          <div 
            className="relative z-10 drop-shadow-2xl hover:scale-105 transition-transform duration-700"
            style={{ transform: `translateY(${scrollProgress * -20}px) rotate(${scrollProgress * 5}deg)` }}
          >
            <Image
              src={activeProduct.thumbnail}
              alt={activeProduct.title}
              width={520}
              height={520}
              className="rounded-lg"
            />
          </div>
          
          {/* Floating elements around shoe */}
          <div 
            className="absolute -left-10 top-10 w-24 h-24 rounded-lg bg-gradient-to-br from-pink-400 to-orange-400 opacity-80 shadow-lg"
            style={{ transform: `translateY(${scrollProgress * 40}px) rotate(${scrollProgress * -10}deg)` }}
          />
          <div 
            className="absolute -right-10 bottom-10 w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 opacity-80 shadow-lg"
            style={{ transform: `translateY(${scrollProgress * -40}px) rotate(${scrollProgress * 15}deg)` }}
          />
        </div>
      </section>

      {/* Top Searches & Rank */}
      {searchQuery && (
        <section className="px-6 md:px-20 py-16 relative">
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-yellow-400/10 blur-2xl -z-10" />

          <h3 className="text-4xl font-extrabold mb-12 text-center">
            Search Results for{" "}
            <span className="bg-gradient-to-r from-pink-400 to-yellow-400 bg-clip-text text-transparent">
              "{searchQuery}"
            </span>
          </h3>

          <div className="flex flex-col md:flex-row justify-center items-stretch gap-10 max-w-6xl mx-auto">
            {/* Rank Card */}
            {searchRank !== null && (
              <div className="flex-1 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-3xl p-8 shadow-xl transition duration-500 hover:scale-105 hover:shadow-pink-500/40">
                <div className="flex items-center justify-center mb-6">
                  <div className="bg-gradient-to-br from-pink-400 to-purple-500 p-4 rounded-full shadow-lg animate-pulse">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
                <h4 className="text-2xl font-semibold mb-3 text-center">Search Rank</h4>
                <p className="text-5xl font-extrabold text-center text-pink-300 drop-shadow-lg">{searchRank}</p>
                <p className="text-center opacity-80 mt-3">in popularity</p>
              </div>
            )}

            {/* Top Searches Card */}
            <div className="flex-1 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-3xl p-8 shadow-xl transition duration-500 hover:scale-105 hover:shadow-yellow-500/30">
              <div className="flex items-center justify-center mb-6">
                <div className="bg-gradient-to-br from-yellow-400 to-pink-400 p-4 rounded-full shadow-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
              </div>
              <h4 className="text-2xl font-semibold mb-6 text-center">🔥 Trending Searches</h4>
              {topSearches.length > 0 ? (
                <ul className="space-y-3">
                  {topSearches.slice(0, 5).map((s, idx) => (
                    <li
                      key={s.term}
                      className="flex justify-between items-center bg-white/10 border border-white/20 rounded-lg px-5 py-3 hover:bg-white/20 transition group"
                    >
                      <span className="font-medium flex items-center">
                        <span className={`w-7 h-7 flex items-center justify-center rounded-full mr-3 font-bold ${
                          idx === 0 ? 'bg-yellow-400 text-gray-900 animate-bounce' : 
                          idx === 1 ? 'bg-gray-400 text-white' : 
                          idx === 2 ? 'bg-amber-700 text-white' : 'bg-gray-700 text-white'
                        }`}>
                          {idx + 1}
                        </span>
                        {s.term}
                      </span>
                      <span className="font-bold bg-white/20 px-3 py-1 rounded-md text-sm">
                        {s.cnt}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center opacity-70 py-6">No trending searches yet</p>
              )}
            </div>
          </div>
        </section>
      )}


      {/* Catalog */}
      <section id="catalog" className="py-24 px-6 md:px-20 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-900/5 -z-10" />
        
        <h3 className="text-4xl md:text-5xl font-bold text-center mb-16 relative">
          <span className="bg-gradient-to-r from-pink-400 to-yellow-300 bg-clip-text text-transparent">
            Explore Our Collection
          </span>
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-pink-400 to-yellow-300 rounded-full"></div>
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              onMouseEnter={() => setHoveredProduct(product.id)}
              onMouseLeave={() => setHoveredProduct(null)}
              onClick={() => handleProductClick(product.id)}
              className={`relative p-6 rounded-2xl shadow-xl cursor-pointer group overflow-hidden transition-all duration-500 ${
                darkMode ? "bg-gray-800/60 backdrop-blur-md" : "bg-white/80 backdrop-blur-md"
              } ${hoveredProduct === product.id ? 'scale-105 shadow-2xl' : ''}`}
            >
              {/* Hover overlay */}
              <div className={`absolute inset-0 bg-gradient-to-br from-pink-400/10 via-transparent to-yellow-400/10 opacity-0 group-hover:opacity-100 transition duration-500 ${
                hoveredProduct === product.id ? 'opacity-100' : ''
              }`} />
              
              {/* Product image */}
              <div className="relative h-48 overflow-hidden rounded-lg">
                <Image
                  src={product.thumbnail}
                  alt={product.title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              
              {/* Product info */}
              <div className="mt-6 space-y-2 text-center relative z-10">
                <h4 className="text-lg font-bold line-clamp-1">{product.title}</h4>
                <p className="text-sm opacity-70">{product.brand}</p>
                <p className="text-pink-400 font-bold text-xl">
                  ${product.price}
                </p>
              </div>
              
              {/* Hover button */}
              <div className={`absolute bottom-4 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition duration-300 ${
                hoveredProduct === product.id ? 'opacity-100' : ''
              }`}>
                {/* <button className="px-4 py-2 bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-full text-sm font-semibold shadow-lg">
                  Quick View
                </button> */}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modal */}
      {modalOpen && productDetails && (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4">
          <div
            className={`rounded-3xl max-w-2xl w-full p-8 relative transition-all duration-300 scale-95 animate-in fade-in-90 zoom-in-90 ${
              darkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"
            }`}
          >
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-xl font-bold p-2 rounded-full hover:bg-gray-700 transition"
            >
              ✕
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="relative h-64 md:h-80 rounded-lg overflow-hidden">
                <Image
                  src={productDetails.thumbnail}
                  alt={productDetails.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">{productDetails.title}</h3>
                <p className="text-pink-400 font-bold text-xl mb-4">
                  ${productDetails.price}
                </p>
                <p className="text-sm mb-4">{productDetails.description}</p>
                <div className="flex space-x-4 mt-6">
                  {/* <button className="px-6 py-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-full font-semibold shadow-lg hover:shadow-pink-500/30 transition">
                    Add to Cart
                  </button> */}
                  {/* <button className="px-6 py-3 border border-gray-300 rounded-full font-semibold hover:bg-gray-100 transition">
                    Wishlist
                  </button> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Team Section */}
      <section
        id="team"
        className={`py-24 px-6 md:px-20 relative ${
          darkMode ? "bg-gray-900/40" : "bg-gray-100/60"
        }`}
      >
        <div className="absolute inset-0 bg-grid-pattern opacity-10 -z-10"></div>

        <h3 className="text-4xl md:text-5xl font-bold text-center mb-20 relative">
          <span className="bg-gradient-to-r from-pink-400 to-yellow-300 bg-clip-text text-transparent">
            Meet The Team
          </span>
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-28 h-1 bg-gradient-to-r from-pink-400 to-yellow-300 rounded-full"></div>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 max-w-6xl mx-auto [perspective:1000px]">
          {[
            { name: "TEERASAK RIPANNO", role: "Frontend Developer", img: "/images/Person1.jpg" },
            { name: "THANAKORN THONGSA", role: "Backend Developer", img: "/images/Person2.jpg" },
            { name: "PATIMAKORN SRICHAN", role: "UI/UX Designer", img: "/images/Person3.jpg" },
            { name: "PHATSAKON PANSUWAN", role: "UI/UX Designer", img: "/images/Owen.png" },
          ].map((member) => (
            <div
              key={member.name}
              className={`relative rounded-3xl shadow-lg group overflow-hidden transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl transform-gpu [transform-style:preserve-3d] hover:rotate-x-6 hover:rotate-y-6 ${
                darkMode ? "bg-gray-800/60 backdrop-blur-md" : "bg-white/70 backdrop-blur-md"
              }`}
            >
              {/* Full Body Image */}
              <div className="relative w-full h-80 overflow-hidden">
                <Image
                  src={member.img}
                  alt={member.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-90 group-hover:opacity-100 transition duration-500"></div>
              </div>

              {/* Info Section */}
              <div className="absolute bottom-0 left-0 right-0 p-6 text-center z-10">
                <h4 className="text-xl font-bold text-white drop-shadow-md">{member.name}</h4>
                <span className="inline-block text-xs mt-2 mb-4 px-3 py-1 rounded-full bg-gradient-to-r from-pink-400 to-yellow-300 text-gray-900 font-semibold shadow-md">
                  {member.role}
                </span>

                {/* Social Links */}
                <div className="flex justify-center space-x-3">
                  {["github", "twitter", "linkedin"].map((social, i) => (
                    <button
                      key={i}
                      className="w-9 h-9 rounded-full flex items-center justify-center bg-white/20 backdrop-blur-sm text-white hover:bg-gradient-to-r hover:from-pink-400 hover:to-yellow-300 hover:text-gray-900 transition"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504..."
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-12 px-6 md:px-20 border-t ${
        darkMode ? "border-gray-800 bg-gray-900/40" : "border-gray-200 bg-white"
      }`}>
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h4 className="text-lg font-bold mb-4">KickZ</h4>
            <p className="opacity-70">Premium footwear for the modern lifestyle.</p>
          </div>
          
          {["Products", "Company", "Support", "Follow Us"].map((section) => (
            <div key={section}>
              <h4 className="text-lg font-bold mb-4">{section}</h4>
              <ul className="space-y-2">
                {["About", "Features", "Pricing", "Careers"].map((item) => (
                  <li key={item}>
                    <a href="#" className="opacity-70 hover:opacity-100 transition">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t text-center opacity-70 text-sm">
          <p>© 2023 KickZ. All rights reserved.</p>
        </div>
      </footer>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes floatReverse {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(20px) rotate(-5deg); }
        }
        .bg-grid-pattern {
          background-image: url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%239C92AC' fill-opacity='0.1' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3Ccircle cx='13' cy='13' r='3'/%3E%3C/g%3E%3C/svg%3E");
        }
      `}</style>
    </div>
  );
}

