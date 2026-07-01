import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { CardSkeleton } from '../components/Skeleton';

const FarmNews = () => {
  const [news, setNews] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, per_page: 6 });
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (search.trim()) params.set('search', search.trim());
      const res = await api.get(`/farm-news?${params}`);
      setNews(res.data.news || []);
      setTotalPages(res.data.total_pages || 1);
    } catch (err) {
      console.error('Failed to fetch news:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, page]);


  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchNews();
  };

  const categories = [
    { value: 'all', label: 'All News' },
    { value: 'Policy', label: 'Policy' },
    { value: 'Market', label: 'Market' },
    { value: 'Technology', label: 'Technology' },
    { value: 'Weather', label: 'Weather' },
    { value: 'Sustainable Farming', label: 'Sustainable' },
    { value: 'Market Access', label: 'Market Access' }
  ];

  const getCategoryColor = (cat) => {
    const colors = {
      Policy: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      Market: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      Technology: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      Weather: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'Sustainable Farming': 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400',
      'Market Access': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400'
    };
    return colors[cat] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold">📰 Farm News</h1>
          <button onClick={() => { setPage(1); fetchNews(); }} className="btn-secondary text-sm">🔄 Refresh</button>
        </div>
        <form onSubmit={handleSearch} className="mb-6 flex gap-2">
          <input type="text" placeholder="Search news..." className="input-field flex-1"
            value={search} onChange={e => setSearch(e.target.value)} />
          <button type="submit" className="btn-primary px-6">Search</button>
        </form>
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button key={cat.value}
                onClick={() => { setSelectedCategory(cat.value); setPage(1); }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedCategory === cat.value
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}>
                {cat.label}
              </button>
            ))}
          </div>
        </div>
        {loading ? (
          <div className="space-y-6"><CardSkeleton count={3} /></div>
        ) : news.length > 0 ? (
          <>
            <div className="space-y-6">
              {news.map((item, i) => (
                <div key={i} className="card hover:shadow-xl transition-shadow">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {item.image_url && (
                      <img src={item.image_url} alt={item.headline}
                        className="w-full sm:w-48 h-32 object-cover rounded-lg" onError={(e) => e.target.style.display = 'none'} />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                          {item.category}
                        </span>
                        <span className="text-xs text-gray-500">{item.published_date}</span>
                        <span className="text-xs text-gray-500">• {item.source}</span>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{item.headline}</h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">{item.summary}</p>
                      {item.article_url && (
                        <a href={item.article_url} target="_blank" rel="noopener noreferrer"
                          className="inline-block mt-3 text-sm text-green-600 hover:text-green-700 font-medium">Read full article →</a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                  className="btn-secondary text-sm disabled:opacity-50">← Previous</button>
                <span className="flex items-center px-4 text-sm text-gray-600 dark:text-gray-400">Page {page} of {totalPages}</span>
                <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                  className="btn-secondary text-sm disabled:opacity-50">Next →</button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📭</div>
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">No news found</h3>
            <p className="text-gray-500 mt-1">Try a different category or search term</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmNews;
