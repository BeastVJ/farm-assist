import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { CardSkeleton } from '../components/Skeleton';

const GovernmentSchemes = () => {
  const [schemes, setSchemes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchSchemes = useCallback(async () => {
    setLoading(true);
    try {
      const cat = selectedCategory === 'all' ? '' : selectedCategory;
      const res = await api.get(`/government-schemes${cat ? `?category=${cat}` : ''}`);
      setSchemes(res.data.schemes || []);
    } catch (err) {
      console.error('Failed to fetch schemes:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchSchemes();
  }, [fetchSchemes]);

  const categories = [
    { value: 'all', label: 'All Schemes' },
    { value: 'Financial Support', label: 'Financial Support' },
    { value: 'Insurance', label: 'Insurance' },
    { value: 'Credit & Finance', label: 'Credit & Loans' },
    { value: 'Technology', label: 'Technology' },
    { value: 'Social Security', label: 'Social Security' },
    { value: 'Market Access', label: 'Market Access' },
    { value: 'Infrastructure', label: 'Infrastructure' },
    { value: 'Sustainable Farming', label: 'Sustainable' },
    { value: 'Horticulture', label: 'Horticulture' }
  ];

  const getCategoryColor = (cat) => {
    const colors = {
      'Financial Support': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'Insurance': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'Credit & Finance': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'Technology': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      'Social Security': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      'Market Access': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
      'Infrastructure': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      'Sustainable Farming': 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400',
      'Horticulture': 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400'
    };
    return colors[cat] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">🏛️ Government Schemes</h1>
          <button onClick={fetchSchemes} className="btn-secondary text-sm">🔄 Refresh</button>
        </div>
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6"><CardSkeleton count={4} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {schemes.map((scheme, i) => (
              <div key={i} className="card hover:shadow-xl transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold">{scheme.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getCategoryColor(scheme.cat)}`}>
                    {scheme.cat}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{scheme.desc}</p>
                <div className="space-y-2 text-sm">
                  <div><span className="font-medium">Eligibility:</span> <span className="text-gray-600 dark:text-gray-400">{scheme.elig}</span></div>
                  <div><span className="font-medium">Benefits:</span> <span className="text-gray-600 dark:text-gray-400">{scheme.benefits}</span></div>
                  <div><span className="font-medium">Documents:</span> <span className="text-gray-600 dark:text-gray-400">{scheme.docs}</span></div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {scheme.web && (
                      <a href={scheme.web} target="_blank" rel="noopener noreferrer"
                        className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors">🌐 Website</a>
                    )}
                    {scheme.app && (
                      <a href={scheme.app} target="_blank" rel="noopener noreferrer"
                        className="text-xs bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors">📝 Apply</a>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Updated: {scheme.updated}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl">
          <h2 className="text-xl font-semibold text-blue-800 dark:text-blue-300 mb-4">📞 Need Help?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <h3 className="font-medium text-blue-800 dark:text-blue-300">Kisan Call Center</h3>
              <p className="text-blue-600 dark:text-blue-400">1800-180-1551</p>
            </div>
            <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <h3 className="font-medium text-blue-800 dark:text-blue-300">PM-KISAN Helpline</h3>
              <p className="text-blue-600 dark:text-blue-400">011-24300606</p>
            </div>
            <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <h3 className="font-medium text-blue-800 dark:text-blue-300">Agriculture Ministry</h3>
              <p className="text-blue-600 dark:text-blue-400">agricoop.gov.in</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GovernmentSchemes;
