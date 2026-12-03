import React, { useState, useMemo, useCallback } from 'react';
import UserLayout from '../../layouts/UserLayout';
import { useMatch } from '../../context/MatchContext';
import {
  FaNewspaper,
  FaSearch,
  FaTimes,
  FaClock,
  FaCalendarAlt,
  FaUser,
  FaChevronRight,
  FaBullhorn,
  FaMedal,
  FaTrophy,
  FaFutbol,
  FaUsers,
} from 'react-icons/fa';

const CATEGORIES = ['All', 'Match Results', 'League News', 'Team Updates', 'Player News', 'Announcements'];

const CATEGORY_STYLES = {
  'Match Results':  { bg: '#16a34a', light: '#16a34a22', label: 'Match Results' },
  'League News':    { bg: '#0ea5e9', light: '#0ea5e922', label: 'League News' },
  'Team Updates':   { bg: '#f97316', light: '#f9731622', label: 'Team Updates' },
  'Player News':    { bg: '#8b5cf6', light: '#8b5cf622', label: 'Player News' },
  'Announcements':  { bg: '#dc2626', light: '#dc262622', label: 'Announcements' },
};

const CATEGORY_ICONS = {
  'Match Results':  FaMedal,
  'League News':    FaTrophy,
  'Team Updates':   FaUsers,
  'Player News':    FaFutbol,
  'Announcements':  FaBullhorn,
};

function getCategoryStyle(category) {
  return CATEGORY_STYLES[category] || { bg: '#475569', light: '#47556922', label: category };
}

function getReadTime(text) {
  if (!text) return '1 min read';
  const words = text.split(/\s+/).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

function formatRelativeDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date)) return dateStr;
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / 86400000);
  if (days === 0) {
    const hours = Math.floor(diff / 3600000);
    if (hours === 0) {
      const mins = Math.floor(diff / 60000);
      return mins <= 1 ? 'Just now' : `${mins} minutes ago`;
    }
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  }
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date)) return dateStr;
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80',
  'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80',
  'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800&q=80',
  'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=800&q=80',
  'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80',
];

function getImageSrc(article, index) {
  if (article.image && article.image.startsWith('http')) return article.image;
  return PLACEHOLDER_IMAGES[index % PLACEHOLDER_IMAGES.length];
}

function ArticleModal({ article, onClose }) {
  if (!article) return null;
  const catStyle = getCategoryStyle(article.category);
  const CatIcon = CATEGORY_ICONS[article.category] || FaNewspaper;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.8)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: 20,
          maxWidth: 720,
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Article Image */}
        <div style={{ position: 'relative' }}>
          <img
            src={getImageSrc(article, 0)}
            alt={article.title}
            style={{
              width: '100%',
              height: 280,
              objectFit: 'cover',
              borderRadius: '20px 20px 0 0',
              display: 'block',
            }}
            onError={e => { e.target.src = PLACEHOLDER_IMAGES[0]; }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(30,41,59,1) 0%, transparent 60%)',
              borderRadius: '20px 20px 0 0',
            }}
          />
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              background: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(8px)',
              border: 'none',
              borderRadius: 10,
              color: '#f1f5f9',
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            <FaTimes />
          </button>

          {/* Category Badge over image */}
          <div style={{ position: 'absolute', bottom: 20, left: 24 }}>
            <span
              style={{
                background: catStyle.bg,
                color: '#fff',
                borderRadius: 20,
                padding: '5px 14px',
                fontSize: 12,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <CatIcon style={{ fontSize: 10 }} />
              {article.category}
            </span>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '24px 32px 32px' }}>
          <h2 style={{ color: '#f1f5f9', fontWeight: 800, fontSize: 24, lineHeight: 1.3, marginBottom: 12 }}>
            {article.title}
          </h2>

          <div className="d-flex gap-4 align-items-center mb-4 flex-wrap">
            {article.author && (
              <div className="d-flex align-items-center gap-2">
                <FaUser style={{ color: '#475569', fontSize: 11 }} />
                <span style={{ color: '#94a3b8', fontSize: 13 }}>{article.author}</span>
              </div>
            )}
            <div className="d-flex align-items-center gap-2">
              <FaCalendarAlt style={{ color: '#475569', fontSize: 11 }} />
              <span style={{ color: '#94a3b8', fontSize: 13 }}>{formatDate(article.publishDate)}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <FaClock style={{ color: '#475569', fontSize: 11 }} />
              <span style={{ color: '#94a3b8', fontSize: 13 }}>{getReadTime(article.description)}</span>
            </div>
          </div>

          <div
            style={{
              color: '#cbd5e1',
              fontSize: 15,
              lineHeight: 1.75,
              whiteSpace: 'pre-wrap',
            }}
          >
            {article.description}
          </div>
        </div>
      </div>
    </div>
  );
}

function FeaturedArticle({ article, index, onClick }) {
  if (!article) return null;
  const catStyle = getCategoryStyle(article.category);
  const CatIcon = CATEGORY_ICONS[article.category] || FaNewspaper;

  return (
    <div
      onClick={() => onClick(article)}
      style={{
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: 20,
        overflow: 'hidden',
        cursor: 'pointer',
        marginBottom: 32,
        transition: 'transform 0.2s, box-shadow 0.2s',
        position: 'relative',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div className="row g-0" style={{ minHeight: 280 }}>
        <div className="col-md-6" style={{ position: 'relative' }}>
          <img
            src={getImageSrc(article, index)}
            alt={article.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', minHeight: 240 }}
            onError={e => { e.target.src = PLACEHOLDER_IMAGES[index % PLACEHOLDER_IMAGES.length]; }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to right, transparent 60%, #1e293b)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 16,
              left: 16,
              background: catStyle.bg,
              color: '#fff',
              borderRadius: 20,
              padding: '5px 14px',
              fontSize: 12,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <CatIcon style={{ fontSize: 10 }} />
            FEATURED
          </div>
        </div>

        <div className="col-md-6 d-flex align-items-center">
          <div style={{ padding: '32px 32px 32px 24px', width: '100%' }}>
            <span
              style={{
                background: catStyle.light,
                color: catStyle.bg,
                borderRadius: 20,
                padding: '4px 12px',
                fontSize: 11,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                marginBottom: 12,
              }}
            >
              <CatIcon style={{ fontSize: 9 }} />
              {article.category}
            </span>

            <h2
              style={{
                color: '#f1f5f9',
                fontWeight: 800,
                fontSize: 22,
                lineHeight: 1.35,
                marginBottom: 12,
              }}
            >
              {article.title}
            </h2>

            <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
              {article.description
                ? article.description.slice(0, 180) + (article.description.length > 180 ? '…' : '')
                : ''}
            </p>

            <div className="d-flex gap-3 align-items-center flex-wrap">
              {article.author && (
                <div className="d-flex align-items-center gap-1">
                  <FaUser style={{ color: '#475569', fontSize: 10 }} />
                  <span style={{ color: '#64748b', fontSize: 12 }}>{article.author}</span>
                </div>
              )}
              <div className="d-flex align-items-center gap-1">
                <FaClock style={{ color: '#475569', fontSize: 10 }} />
                <span style={{ color: '#64748b', fontSize: 12 }}>{getReadTime(article.description)}</span>
              </div>
              <div className="d-flex align-items-center gap-1">
                <FaCalendarAlt style={{ color: '#475569', fontSize: 10 }} />
                <span style={{ color: '#64748b', fontSize: 12 }}>{formatRelativeDate(article.publishDate)}</span>
              </div>
            </div>

            <div
              className="d-flex align-items-center gap-1 mt-3"
              style={{ color: '#0ea5e9', fontSize: 13, fontWeight: 600 }}
            >
              Read Full Article <FaChevronRight style={{ fontSize: 10 }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NewsCard({ article, index, onClick }) {
  const catStyle = getCategoryStyle(article.category);
  const CatIcon = CATEGORY_ICONS[article.category] || FaNewspaper;

  return (
    <div
      onClick={() => onClick(article)}
      style={{
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: 16,
        overflow: 'hidden',
        cursor: 'pointer',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.15s, border-color 0.15s, box-shadow 0.15s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.borderColor = catStyle.bg;
        e.currentTarget.style.boxShadow = `0 8px 24px ${catStyle.bg}22`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = '#334155';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <img
          src={getImageSrc(article, index)}
          alt={article.title}
          style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }}
          onError={e => { e.target.src = PLACEHOLDER_IMAGES[index % PLACEHOLDER_IMAGES.length]; }}
        />
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            background: catStyle.bg,
            color: '#fff',
            borderRadius: 20,
            padding: '3px 10px',
            fontSize: 10,
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <CatIcon style={{ fontSize: 8 }} />
          {article.category}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '16px 16px 20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3
          style={{
            color: '#f1f5f9',
            fontWeight: 700,
            fontSize: 15,
            lineHeight: 1.4,
            marginBottom: 8,
            flex: 1,
          }}
        >
          {article.title}
        </h3>
        <p
          style={{
            color: '#94a3b8',
            fontSize: 13,
            lineHeight: 1.55,
            marginBottom: 14,
          }}
        >
          {article.description
            ? article.description.slice(0, 120) + (article.description.length > 120 ? '…' : '')
            : ''}
        </p>

        <div className="d-flex justify-content-between align-items-center mt-auto">
          <div className="d-flex align-items-center gap-1">
            <FaCalendarAlt style={{ color: '#475569', fontSize: 10 }} />
            <span style={{ color: '#64748b', fontSize: 11 }}>{formatRelativeDate(article.publishDate)}</span>
          </div>
          <div className="d-flex align-items-center gap-1">
            <FaClock style={{ color: '#475569', fontSize: 10 }} />
            <span style={{ color: '#64748b', fontSize: 11 }}>{getReadTime(article.description)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewsPage() {
  const { news } = useMatch();
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedArticle, setSelectedArticle] = useState(null);

  const allNews = useMemo(() => {
    return [...(news || [])].sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate));
  }, [news]);

  const filtered = useMemo(() => {
    let list = allNews;

    if (activeTab !== 'All') {
      list = list.filter(a => a.category === activeTab);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        a =>
          a.title?.toLowerCase().includes(q) ||
          a.description?.toLowerCase().includes(q) ||
          a.author?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allNews, activeTab, search]);

  const categoryCount = useCallback(
    cat => {
      if (cat === 'All') return allNews.length;
      return allNews.filter(a => a.category === cat).length;
    },
    [allNews]
  );

  const featured = filtered[0] || null;
  const rest = filtered.slice(1);

  return (
    <UserLayout>
      <div style={{ background: '#0f172a', minHeight: '100vh', paddingBottom: 60 }}>
        {/* Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            borderBottom: '1px solid #1e293b',
            padding: '48px 0 0',
          }}
        >
          <div className="container">
            <div className="d-flex align-items-center gap-3 mb-6">
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #f97316, #ea580c)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <FaNewspaper style={{ color: '#fff', fontSize: 22 }} />
              </div>
              <div>
                <h1 style={{ color: '#f1f5f9', fontWeight: 800, fontSize: 32, margin: 0 }}>
                  News & Updates
                </h1>
                <p style={{ color: '#94a3b8', margin: 0, fontSize: 15 }}>
                  Latest from the league — {allNews.length} articles
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div
              style={{
                display: 'flex',
                gap: 0,
                marginTop: 24,
                overflowX: 'auto',
                borderBottom: 'none',
                scrollbarWidth: 'none',
              }}
            >
              {CATEGORIES.map(cat => {
                const count = categoryCount(cat);
                const isActive = activeTab === cat;
                const catStyle = getCategoryStyle(cat);

                return (
                  <button
                    key={cat}
                    onClick={() => { setActiveTab(cat); }}
                    style={{
                      background: 'none',
                      border: 'none',
                      borderBottom: isActive ? `3px solid ${cat === 'All' ? '#0ea5e9' : catStyle.bg}` : '3px solid transparent',
                      color: isActive ? '#f1f5f9' : '#64748b',
                      fontWeight: isActive ? 700 : 400,
                      fontSize: 14,
                      padding: '10px 18px',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'color 0.15s, border-color 0.15s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    {cat}
                    {count > 0 && (
                      <span
                        style={{
                          background: isActive
                            ? cat === 'All' ? '#0ea5e9' : catStyle.bg
                            : '#334155',
                          color: '#fff',
                          borderRadius: 20,
                          padding: '0 7px',
                          fontSize: 11,
                          fontWeight: 700,
                          minWidth: 20,
                          textAlign: 'center',
                        }}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="container" style={{ marginTop: 32 }}>
          {/* Search */}
          <div className="row mb-4">
            <div className="col-md-5">
              <div style={{ position: 'relative' }}>
                <FaSearch
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#475569',
                    fontSize: 13,
                  }}
                />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{
                    width: '100%',
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: 10,
                    padding: '11px 14px 11px 40px',
                    color: '#f1f5f9',
                    fontSize: 14,
                    outline: 'none',
                  }}
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#475569',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                  >
                    <FaTimes style={{ fontSize: 12 }} />
                  </button>
                )}
              </div>
            </div>
            {search && (
              <div className="col-md-7 d-flex align-items-center">
                <span style={{ color: '#64748b', fontSize: 14 }}>
                  {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
                </span>
              </div>
            )}
          </div>

          {/* No results */}
          {filtered.length === 0 && (
            <div
              style={{
                background: '#1e293b',
                borderRadius: 16,
                padding: 60,
                textAlign: 'center',
                color: '#64748b',
              }}
            >
              <FaNewspaper style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }} />
              <p style={{ fontSize: 18, margin: 0 }}>No articles found</p>
              <p style={{ fontSize: 14, marginTop: 8 }}>
                {search ? `No results for "${search}".` : 'No articles in this category yet.'}
              </p>
            </div>
          )}

          {/* Featured Article */}
          {featured && (
            <FeaturedArticle
              article={featured}
              index={0}
              onClick={setSelectedArticle}
            />
          )}

          {/* Articles Grid */}
          {rest.length > 0 && (
            <>
              <h2
                style={{
                  color: '#94a3b8',
                  fontSize: 13,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: 20,
                  fontWeight: 600,
                }}
              >
                More Stories
              </h2>
              <div className="row g-4">
                {rest.map((article, idx) => (
                  <div key={article.id} className="col-xl-4 col-md-6">
                    <NewsCard
                      article={article}
                      index={idx + 1}
                      onClick={setSelectedArticle}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Article Modal */}
      {selectedArticle && (
        <ArticleModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      )}
    </UserLayout>
  );
}
