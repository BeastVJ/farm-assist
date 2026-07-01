import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { useToast } from '../utils/ToastContext';
import { CardSkeleton } from '../components/Skeleton';

const CropSuggestion = () => {
  const [form, setForm] = useState({
    soil_type: 'loamy', water_availability: 'medium', climate: 'temperate',
    land_area: 1, temperature: 25, ph: 6.5
  });
  const [suggestions, setSuggestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/predict/crop-suggestion', {
        ...form,
        land_area: parseFloat(form.land_area),
        temperature: parseFloat(form.temperature),
        ph: parseFloat(form.ph)
      });
      setSuggestions(res.data.suggestions);
      showToast('Suggestions ready', 'success');
    } catch (err) {
      showToast('Failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div>
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
        <h1 className="text-3xl font-bold mb-8">Crop Suggestion</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Farm Details</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Soil</label><select name="soil_type" className="input-field" value={form.soil_type} onChange={handleChange}><option value="clay">Clay</option><option value="sandy">Sandy</option><option value="loamy">Loamy</option></select></div>
                <div><label className="block text-sm font-medium mb-1">Water</label><select name="water_availability" className="input-field" value={form.water_availability} onChange={handleChange}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div>
                <div><label className="block text-sm font-medium mb-1">Climate</label><select name="climate" className="input-field" value={form.climate} onChange={handleChange}><option value="tropical">Tropical</option><option value="temperate">Temperate</option><option value="arid">Arid</option></select></div>
                <div><label className="block text-sm font-medium mb-1">Temp (C)</label><input type="number" name="temperature" className="input-field" value={form.temperature} onChange={handleChange} /></div>
                <div><label className="block text-sm font-medium mb-1">pH</label><input type="number" name="ph" step="0.1" className="input-field" value={form.ph} onChange={handleChange} /></div>
                <div><label className="block text-sm font-medium mb-1">Land (ha)</label><input type="number" name="land_area" step="0.1" className="input-field" value={form.land_area} onChange={handleChange} /></div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Analyzing...' : 'Get Suggestions'}</button>
            </form>
          </div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Recommended Crops</h2>
            {loading ? <CardSkeleton count={3} /> : suggestions ? (
              <div className="space-y-3">
                {suggestions.map((crop, i) => (
                  <div key={i} className="p-4 border border-gray-100 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all hover:shadow-md">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-lg font-semibold">{crop.name}</h3>
                      <span className="text-sm bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full">{crop.suitability}%</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{crop.season} - {crop.duration}</p>
                    <p className="text-xs text-gray-500 mt-1">Invest: {crop.investment} | Profit: {crop.profit}</p>
                    <p className="text-xs text-blue-500 mt-2">Click for details</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-12">Fill in farm details</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CropSuggestion;
