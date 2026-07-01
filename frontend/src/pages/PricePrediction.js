import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { useToast } from '../utils/ToastContext';
import { CardSkeleton } from '../components/Skeleton';

const crops = [
  { value: '', label: 'Select Crop' },
  { value: 'wheat', label: 'Wheat' },
  { value: 'rice', label: 'Rice' },
  { value: 'corn', label: 'Corn' },
  { value: 'cotton', label: 'Cotton' },
  { value: 'sugarcane', label: 'Sugarcane' },
  { value: 'potato', label: 'Potato' },
  { value: 'tomato', label: 'Tomato' },
  { value: 'onion', label: 'Onion' },
  { value: 'pulses', label: 'Pulses' },
  { value: 'oilseeds', label: 'Oilseeds' }
];

const PricePrediction = () => {
  const [form, setForm] = useState({
    crop_name: '', season: 'rabi', market_demand: 50, supply: 50, weather_factor: 50
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/predict/price', {
        ...form,
        market_demand: parseInt(form.market_demand),
        supply: parseInt(form.supply),
        weather_factor: parseInt(form.weather_factor)
      });
      setResult(res.data);
      showToast('Prediction ready', 'success');
    } catch (err) {
      showToast('Prediction failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const getTrendColor = (trend) =>
    trend === 'Bullish' ? 'text-green-600' : trend === 'Bearish' ? 'text-red-600' : 'text-gray-600';

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in">
        <h1 className="text-3xl font-bold mb-8">📊 Price Prediction</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Crop Market Details</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Crop</label>
                  <select name="crop_name" className="input-field" value={form.crop_name} onChange={handleChange} required>
                    {crops.map(c => <option key={c.value} value={c.value} disabled={!c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Season</label>
                  <select name="season" className="input-field" value={form.season} onChange={handleChange}>
                    <option value="kharif">Kharif</option><option value="rabi">Rabi</option><option value="summer">Summer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Market Demand: {form.market_demand}%</label>
                <input type="range" name="market_demand" min="0" max="100" className="w-full accent-green-600" value={form.market_demand} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Supply Level: {form.supply}%</label>
                <input type="range" name="supply" min="0" max="100" className="w-full accent-green-600" value={form.supply} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Weather Factor: {form.weather_factor}%</label>
                <input type="range" name="weather_factor" min="0" max="100" className="w-full accent-green-600" value={form.weather_factor} onChange={handleChange} />
              </div>
              <button type="submit" disabled={loading || !form.crop_name} className="btn-primary w-full">
                {loading ? 'Predicting...' : 'Predict Price'}
              </button>
            </form>
          </div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Price Forecast</h2>
            {loading ? <CardSkeleton /> : result ? (
              <div className="space-y-4">
                <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Predicted Price</p>
                  <div className="text-4xl font-bold text-green-700 dark:text-green-400">₹{result.predicted_price}</div>
                  <p className="text-sm text-gray-500">{result.unit}</p>
                  <p className="text-xs text-gray-400 mt-1">Range: ₹{result.price_range_low} – ₹{result.price_range_high}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                    <p className="text-xs text-blue-600">Base Price</p>
                    <p className="font-semibold">₹{result.base_price}</p>
                  </div>
                  <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                    <p className="text-xs text-purple-600">Confidence</p>
                    <p className="font-semibold">{result.confidence}</p>
                  </div>
                  <div className="p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
                    <p className="text-xs text-yellow-600">Market Trend</p>
                    <p className={`font-semibold ${getTrendColor(result.market_trend)}`}>{result.market_trend}</p>
                  </div>
                  <div className="p-3 bg-pink-50 dark:bg-pink-900/30 rounded-lg">
                    <p className="text-xs text-pink-600">Demand Level</p>
                    <p className="font-semibold">{result.demand_level}</p>
                  </div>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <p className="text-xs font-semibold mb-1 text-gray-500">💡 Suggested Action</p>
                  <p className="text-sm">{result.suggested_action}</p>
                </div>
              </div>
            ) : (
              <p className="text-center text-gray-500 py-12">Select crop details to get price prediction</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricePrediction;
