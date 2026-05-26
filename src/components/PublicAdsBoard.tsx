import React, { useState } from "react";
import { Ad, PricingPackage } from "../types";
import { Megaphone, ExternalLink, Search, Tag, PhoneCall, Building2, MapPin, Sparkles, LogIn, PlusCircle } from "lucide-react";
import { motion } from "motion/react";

interface PublicAdsBoardProps {
  ads: Ad[];
  packages: PricingPackage[];
  onNavigateToLogin: () => void;
  onNavigateToSignup: () => void;
}

export default function PublicAdsBoard({ ads, packages, onNavigateToLogin, onNavigateToSignup }: PublicAdsBoardProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", ...Array.from(new Set(ads.map(ad => ad.category)))];

  const filteredAds = ads.filter(ad => {
    const matchesSearch = 
      ad.title.toLowerCase().includes(search.toLowerCase()) ||
      ad.description.toLowerCase().includes(search.toLowerCase()) ||
      ad.companyName.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = selectedCategory === "All" || ad.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div id="public-ads-board" className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Banner / Corporate Identity */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2.5 rounded-xl shadow-md flex items-center justify-center">
              <Megaphone className="h-6 w-6" id="logo-icon" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 font-display">YA ADVERTISING</h1>
              <p className="text-xs text-emerald-700 font-medium tracking-wide">AY INTERNATIONAL COMPANY</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateToLogin}
              id="btn-goto-login"
              className="text-sm font-semibold text-slate-700 hover:text-emerald-600 px-4 py-2 rounded-lg transition-colors"
            >
              Backstage Login
            </button>
            <button
              onClick={onNavigateToSignup}
              id="btn-goto-signup"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-sm hover:shadow flex items-center gap-2"
            >
              <PlusCircle className="h-4 w-4" />
              Advertise With Us
            </button>
          </div>
        </div>
      </header>

      {/* Hero Intro */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest font-mono">
              Premium Classified Board - Kano Nigeria
            </span>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="text-3xl sm:text-5xl font-bold mt-4 tracking-tight leading-tight font-display"
          >
            Promote Your Products and Services to Millions
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-base sm:text-lg text-slate-300 mt-4 max-w-2xl mx-auto leading-relaxed"
          >
            Secure, rapid, and authorized advertising platform managed by <strong>AY International Company</strong>. Position your business in the hearts of Kano and across premium Nigerian commercial hubs.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap justify-center gap-4 text-xs font-mono text-slate-300"
          >
            <div className="flex items-center gap-1.5 bg-slate-800/60 px-3 py-2 rounded-lg border border-slate-700/50">
              <Building2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>Chairman: Alhaji Yusif Maitama</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-800/60 px-3 py-2 rounded-lg border border-slate-700/50">
              <MapPin className="h-3.5 w-3.5 text-emerald-500" />
              <span>Maiduguri Road, Yar Gaya, Kano</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-800/60 px-3 py-2 rounded-lg border border-slate-700/50">
              <PhoneCall className="h-3.5 w-3.5 text-emerald-500" />
              <span>Support: 08121644140</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Board Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Filters & Rates */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
                <Search className="h-4 w-4 text-emerald-600" />
                Find Advertisements
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Search Keywords</label>
                  <div className="relative">
                    <input
                      type="text"
                      className="w-full pl-3 pr-8 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                      placeholder="e.g. Textiles, Transport..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Category</label>
                  <div className="flex flex-wrap gap-1.5 lg:flex-col">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`text-left text-xs px-3 py-1.5 rounded-lg transition-colors font-medium ${
                          selectedCategory === cat
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : "hover:bg-slate-100 text-slate-600"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Official Advertising Costs Sheet */}
            <div className="bg-gradient-to-b from-white to-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" />
                Current Active Costs
              </h3>
              
              <div className="space-y-4">
                {packages.map(pkg => (
                  <div key={pkg.id} className="relative p-3.5 bg-white border border-slate-100 rounded-xl shadow-xs">
                    <p className="text-xs font-bold text-slate-800">{pkg.name}</p>
                    <p className="text-lg font-extrabold text-emerald-700 tracking-tight mt-0.5">
                      ₦ {pkg.price.toLocaleString()}
                    </p>
                    <p className="text-xxs text-slate-500 font-mono mt-1">Duration: {pkg.durationDays} Active Days</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                <button
                  onClick={onNavigateToSignup}
                  className="w-full bg-slate-900 hover:bg-emerald-800 text-white text-xs font-semibold py-2.5 rounded-xl transition-all shadow-sm"
                >
                  Create Ad Campaign
                </button>
              </div>
            </div>
          </div>

          {/* Active ads cards list */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 font-display">
                Live Placements ({filteredAds.length})
              </h3>
              <p className="text-xs text-slate-400 font-mono font-medium">Updated just now</p>
            </div>

            {filteredAds.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center shadow-xs">
                <Megaphone className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h4 className="text-base font-semibold text-slate-700">No active advertisements found in this criteria</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Be the first business to place a premium promotion on our board! Register and launch your campaign instantly.
                </p>
                <button
                  onClick={onNavigateToSignup}
                  className="mt-4 bg-emerald-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-emerald-700 transition"
                >
                  Place New Advert
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                {filteredAds.map((ad, idx) => (
                  <motion.div
                    key={ad.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row justify-between gap-6"
                  >
                    <div className="space-y-3 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg text-xxs font-bold tracking-wider uppercase border border-emerald-100/30 flex items-center gap-1">
                          <Tag className="h-3 w-3" />
                          {ad.category}
                        </span>
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xxs font-mono">
                          Verified Partner
                        </span>
                      </div>

                      <h4 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight font-display">
                        {ad.title}
                      </h4>

                      <p className="text-sm text-slate-600 leading-relaxed font-normal">
                        {ad.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs text-slate-500 border-t border-slate-100 font-mono">
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          <strong>Company:</strong> {ad.companyName}
                        </span>
                        {ad.websiteUrl && (
                          <a
                            href={ad.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            referrerPolicy="no-referrer"
                            className="text-emerald-600 hover:underline flex items-center gap-0.5"
                          >
                            Visit Site <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="md:w-56 md:border-l md:border-slate-100 md:pl-6 flex flex-col justify-between gap-4 font-mono text-xs">
                      <div className="space-y-1.5 p-3 rounded-lg bg-slate-50 border border-slate-100">
                        <p className="text-slate-400">Campaign Issuer:</p>
                        <p className="font-extrabold text-slate-800">{ad.userName}</p>
                        <p className="text-slate-500 font-sans flex items-center gap-1.5 mt-1 hover:text-emerald-600">
                          <PhoneCall className="h-3 w-3 text-emerald-600" />
                          {ad.userPhone}
                        </p>
                      </div>

                      <div className="text-xxs text-slate-400 font-sans">
                        <p>Published Term: {ad.durationDays} Active Days</p>
                        <p className="mt-0.5">Approved under Alhaji Yusif Maitama rule guidelines.</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Corporate footer details */}
      <footer className="bg-slate-900 text-slate-400 py-12 mt-20 border-t-2 border-emerald-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="text-white font-bold text-base font-display">YA ADVERTISING</h4>
            <p className="text-xs text-emerald-400 mt-1 font-mono font-medium">AY INTERNATIONAL COMPANY</p>
            <p className="text-xs mt-3 leading-relaxed">
              AY International Company is an authorized multi-sector conglomerate in Kano Nigeria. We believe in providing premium advertising opportunities with flawless transparency.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm font-display mb-3">KANO HQ ADDRESS</h4>
            <p className="text-xs leading-relaxed font-mono">
              Maiduguri Road, Yar Gaya<br />
              Dawakin Kudu Local Government<br />
              Kano State, Nigeria.
            </p>
            <p className="text-xs mt-3 text-emerald-400 font-semibold">
              Chairman: Alhaji Yusif Maitama
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm font-display mb-3">CONTACT INFO & HELPLINES</h4>
            <ul className="text-xs space-y-2 font-mono">
              <li className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">●</span>
                <span>Phone: 08133650242</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">●</span>
                <span>Phone: 08121644140</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">●</span>
                <span>Support: yusifinuwa684@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-slate-800 text-center text-xs text-slate-500">
          <p>© 2026 AY International Company. Built strictly to Nigerian Trade Regulations & Secure SSL Protocol Standards.</p>
        </div>
      </footer>
    </div>
  );
}
