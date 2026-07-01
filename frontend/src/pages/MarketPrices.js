import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { CardSkeleton } from '../components/Skeleton';

const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Pune', 'Lucknow'];

const MarketPrices = () => {
  const [data, setData] = useState(null);
  const [city, setCity] = useState('Delhi');
  const [cropFilter, setCropFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('name');

  const fetchPrices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/market?city=${city}${cropFilter ? '&crop=' + cropFilter : ''}`);
      setData(res.data);
    } catch (err) {
      console.error('Market fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [city, cropFilter]);

  useEffect(() => { fetchPrices(); }, [fetchPrices]);

  const getSortedPrices = () => {
    if (!data?.prices) return [];
    const entries = Object.entries(data.prices);
    if (sortBy === 'name') entries.sort((a, b) => a[0].localeCompare(b[0]));
    else if (sortBy === 'modal') entries.sort((a, b) => b[1].modal - a[1].modal);
    else if (sortBy === 'min') entries.sort((a, b) => b[1].min - a[1].min);
    return entries;
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-8"><CardSkeleton count={4} /></div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">💰 Market Prices</h1>
          <button onClick={fetchPrices} className="btn-secondary text-sm">🔄 Refresh</button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <select value={city} onChange={e => setCity(e.target.value)} className="input-field flex-1">
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="text" placeholder="Filter by crop..." className="input-field flex-1"
            value={cropFilter} onChange={e => setCropFilter(e.target.value)} />
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-field w-40">
            <option value="name">Sort: Name</option>
            <option value="modal">Sort: Price</option>
            <option value="min">Sort: Min Price</option>
          </select>
        </div>

        {data && (
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">{data.city}</h2>
                <p className="text-sm text-gray-500">{data.state} • {data.mandis?.join(', ')}</p>
              </div>
              <p className="text-sm text-gray-500">📅 {data.last_updated}</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="py-3 px-2 font-semibold text-gray-700 dark:text-gray-300">Crop</th>
                    <th className="py-3 px-2 font-semibold text-gray-700 dark:text-gray-300 text-right">Min (₹)</th>
                    <th className="py-3 px-2 font-semibold text-gray-700 dark:text-gray-300 text-right">Modal (₹)</th>
                    <th className="py-3 px-2 font-semibold text-gray-700 dark:text-gray-300 text-right">Max (₹)</th>
                    <th className="py-3 px-2 font-semibold text-gray-700 dark:text-gray-300 text-right">Range</th>
                  </tr>
                </thead>
                <tbody>
                  {getSortedPrices().map(([crop, prices]) => (
                    <tr key={crop} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="py-3 px-2 font-medium capitalize text-gray-800 dark:text-white">{crop}</td>
                      <td className="py-3 px-2 text-right text-gray-600 dark:text-gray-400">₹{prices.min}</td>
                      <td className="py-3 px-2 text-right font-semibold text-green-600 dark:text-green-400">₹{prices.modal}</td>
                      <td className="py-3 px-2 text-right text-gray-600 dark:text-gray-400">₹{prices.max}</td>
                      <td className="py-3 px-2 text-right">
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
                          ₹{prices.max - prices.min}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-400 mt-4 text-center">Prices per quintal • Source: AGMARKNET</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketPrices;
