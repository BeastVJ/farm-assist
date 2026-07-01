import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { useToast } from '../utils/ToastContext';
import { CardSkeleton } from '../components/Skeleton';

const PestAlerts = () => {
  const [form, setForm] = useState({
    crop: 'rice', region: 'North India', season: 'kharif',
    temperature: 25, humidity: 65, symptoms: '', growth_stage: 'Seedling'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/predict/pests', {
        ...form,
        temperature: parseFloat(form.temperature),
        humidity: parseFloat(form.humidity)
      });
      setResult(res.data);
      showToast('Analysis complete', 'success');
    } catch (err) {
      showToast('Failed to analyze', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const getSeverityColor = (s) =>
    s === 'High' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    : s === 'Medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';

  return (
    <div>
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
        <h1 className="text-3xl font-bold mb-8">🐛 Pest Prediction</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Farm & Weather Details</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Crop</label>
                  <select name="crop" className="input-field" value={form.crop} onChange={handleChange}>
                    <option value="rice">Rice</option><option value="wheat">Wheat</option>
                    <option value="cotton">Cotton</option><option value="corn">Corn</option>
                    <option value="sugarcane">Sugarcane</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Region</label>
                  <select name="region" className="input-field" value={form.region} onChange={handleChange}>
                    <option>North India</option><option>South India</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Season</label>
                  <select name="season" className="input-field" value={form.season} onChange={handleChange}>
                    <option value="kharif">Kharif</option><option value="rabi">Rabi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Growth Stage</label>
                  <select name="growth_stage" className="input-field" value={form.growth_stage} onChange={handleChange}>
                    <option>Seedling</option><option>Vegetative</option><option>Flowering</option><option>Maturity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Temp (°C)</label>
                  <input type="number" name="temperature" className="input-field" value={form.temperature} onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Humidity (%)</label>
                  <input type="number" name="humidity" className="input-field" value={form.humidity} onChange={handleChange} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Observed Symptoms</label>
                <textarea name="symptoms" className="input-field" rows={2} placeholder="e.g. yellow leaves, holes, wilting..." value={form.symptoms} onChange={handleChange} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Analyzing...' : 'Predict Pests'}
              </button>
            </form>
          </div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Predicted Pests</h2>
            {loading ? <CardSkeleton count={2} /> : result ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 text-sm text-gray-500 mb-2">
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">{result.crop}</span>
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">{result.region}</span>
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">{result.season}</span>
                </div>
                <p className="text-xs text-green-600 font-medium">{result.recommendation}</p>
                {result.pests?.map((p, i) => (
                  <div key={i} className="p-4 border border-gray-100 dark:border-gray-700 rounded-lg space-y-2">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold text-lg">{p.pest_name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(p.severity)}`}>
                        {p.probability}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400"><span className="font-medium">Symptoms:</span> {p.symptoms}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400"><span className="font-medium">Causes:</span> {p.causes}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                      <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded text-xs">
                        <span className="font-medium text-green-700">🌿 Organic:</span> {p.organic_treatment}
                      </div>
                      <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs">
                        <span className="font-medium text-blue-700">🧪 Chemical:</span> {p.chemical_treatment}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500"><span className="font-medium">Prevent:</span> {p.preventive_measures}</p>
                    {p.government_advisory && (
                      <p className="text-xs text-orange-600">🏛️ {p.government_advisory}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-12">Enter details to get pest predictions</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PestAlerts;
