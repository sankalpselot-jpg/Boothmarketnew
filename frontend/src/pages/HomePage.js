/**
 * pages/HomePage.js
 *
 * Public landing page. Shows:
 * - Hero section with CTA
 * - 3-player value proposition
 * - How it works (3 steps)
 * - Product categories grid
 * - Footer CTA
 */

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { categoryApi } from '../services/api';

// ─── Static Data ──────────────────────────────────────────────────────────────
const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Rental Providers List Products',
    desc: 'Individuals with exhibition assets — furniture, LED walls, lighting, wallpaper — list items with images, daily pricing, availability, and delivery radius.',
    icon: '📦',
  },
  {
    step: '02',
    title: 'Consultants Browse & Inquire',
    desc: 'Exhibition booth designers find exactly what they need for their client events. They send an inquiry with event dates and quantity required.',
    icon: '🔍',
  },
  {
    step: '03',
    title: 'Provider Responds & Confirms',
    desc: 'The rental provider reviews the inquiry, responds with availability confirmation, and the deal is done — all within the platform.',
    icon: '✅',
  },
];

const PLAYER_CARDS = [
  {
    role: 'Consultant',
    emoji: '🏗️',
    color: 'from-brand-500 to-brand-700',
    headline: 'Exhibition Booth Designers',
    desc: 'Access hundreds of rental products for your next exhibition. Find furniture, LED, lighting & more in one place.',
    cta: 'Join as Consultant',
    link: '/register?role=consultant',
  },
  {
    role: 'Rental Provider',
    emoji: '🏭',
    color: 'from-blue-500 to-blue-700',
    headline: 'Rental Item Owners',
    desc: 'List your exhibition assets and earn revenue between events. Reach verified consultants actively looking for your products.',
    cta: 'List Your Products',
    link: '/register?role=rental_provider',
  },
  {
    role: 'Company',
    emoji: '🏢',
    color: 'from-purple-500 to-purple-700',
    headline: 'Event Teams & Brands',
    desc: 'Discover vetted exhibition consultants for your next trade show, product launch, or corporate event.',
    cta: 'Find a Consultant',
    link: '/register?role=company',
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
const HomePage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    categoryApi.list()
      .then((res) => setCategories(res.data.data.categories))
      .catch(() => {}); // Silently ignore — categories are optional on homepage
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/marketplace?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="min-h-screen">

      {/* ── Hero Section ─────────────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-dark-900 via-dark-800 to-dark-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="inline-block bg-brand-500/20 text-brand-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-6 border border-brand-500/30">
            India's First B2B Exhibition Rental Marketplace
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
            Rent Exhibition Assets.<br />
            <span className="text-brand-400">Build Brilliant Booths.</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10">
            Connecting exhibition booth consultants with rental providers of furniture,
            LED displays, lighting, wallpaper & more — all in one marketplace.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-2 mb-8">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search LED walls, modular furniture, lighting..."
              className="flex-1 px-5 py-3.5 rounded-xl text-gray-900 bg-white placeholder-gray-400
                         focus:outline-none focus:ring-2 focus:ring-brand-400 text-sm"
            />
            <button type="submit" className="btn-primary px-6 py-3.5 rounded-xl">
              Search
            </button>
          </form>

          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/marketplace" className="btn-primary px-8 py-3 text-base rounded-xl">
              Browse All Rentals
            </Link>
            <Link to="/register" className="btn-secondary px-8 py-3 text-base rounded-xl
              bg-transparent border-gray-500 text-white hover:border-brand-400 hover:text-brand-400">
              Register Free →
            </Link>
          </div>

          {/* Stats bar */}
          <div className="flex flex-wrap justify-center gap-8 mt-16 text-center">
            {[
              { value: '500+', label: 'Rental Products' },
              { value: '100+', label: 'Verified Consultants' },
              { value: '8', label: 'Product Categories' },
              { value: '24h', label: 'Avg Response Time' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl font-extrabold text-brand-400">{stat.value}</div>
                <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3 Player Cards ───────────────────────────────────────────── */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Who Is BoothMarket For?</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">
              Three types of players. One unified platform.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PLAYER_CARDS.map((card) => (
              <div key={card.role} className="card p-8 flex flex-col">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.color}
                  flex items-center justify-center text-2xl mb-5 shadow-md`}>
                  {card.emoji}
                </div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                  {card.role}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{card.headline}</h3>
                <p className="text-gray-500 text-sm leading-relaxed flex-1">{card.desc}</p>
                <Link to={card.link}
                  className="mt-6 btn-primary text-sm w-full text-center py-2.5 rounded-lg">
                  {card.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────── */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
            <p className="text-gray-500 mt-3">Simple. Fast. Transparent.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector line (desktop only) */}
            <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-0.5 bg-brand-200" />
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} className="text-center relative">
                <div className="w-16 h-16 rounded-2xl bg-brand-50 border-2 border-brand-200
                  flex items-center justify-center text-2xl mx-auto mb-5 relative z-10">
                  {step.icon}
                </div>
                <div className="text-xs font-black text-brand-400 tracking-widest mb-2">
                  STEP {step.step}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories Grid ───────────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Browse by Category</h2>
              <p className="text-gray-500 mt-3">Everything you need for an exhibition booth</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/marketplace?categoryId=${cat.id}`}
                  className="card p-5 text-center group hover:border-brand-300 transition-all"
                >
                  <div className="text-3xl mb-3">
                    {/* Category emoji fallback */}
                    {cat.icon_url ? (
                      <img src={cat.icon_url} alt={cat.name} className="w-10 h-10 mx-auto" />
                    ) : (
                      { furniture: '🪑', 'led-displays': '📺', lighting: '💡',
                        'wallpaper-graphics': '🎨', flooring: '🔲', 'modular-structures': '🏗️',
                        'av-equipment': '🎙️', 'counters-kiosks': '🛒' }[cat.slug] || '📦'
                    )}
                  </div>
                  <div className="text-sm font-semibold text-gray-800 group-hover:text-brand-600">
                    {cat.name}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Bottom CTA ───────────────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-brand-600 to-brand-800 py-16 text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-brand-100 mb-8 text-lg">
            Join hundreds of consultants and rental providers already on BoothMarket.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register" className="bg-white text-brand-700 font-bold px-8 py-3
              rounded-xl hover:bg-brand-50 transition-colors">
              Create Free Account
            </Link>
            <Link to="/marketplace" className="border-2 border-white/50 text-white font-bold
              px-8 py-3 rounded-xl hover:bg-white/10 transition-colors">
              Browse Products
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="bg-dark-900 text-gray-400 py-10">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <div className="font-bold text-white text-lg mb-2">BoothMarket</div>
          <p className="mb-4">India's B2B Exhibition Rental Marketplace</p>
          <div className="flex justify-center gap-6 text-xs">
            <Link to="/marketplace" className="hover:text-white">Browse</Link>
            <Link to="/register" className="hover:text-white">Register</Link>
            <Link to="/login" className="hover:text-white">Login</Link>
          </div>
          <p className="mt-6 text-xs text-gray-600">
            © {new Date().getFullYear()} BoothMarket. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
};

export default HomePage;
