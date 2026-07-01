import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { useToast } from '../utils/ToastContext';

const FertilizerRecommendation = () => {
  const [f, setF] = useState({
    crop_type: '', soil_type: 'loamy', nitrogen: '40', phosphorus: '30', potassium: '25',
    ph: '6.5', temperature: '25', humidity: '65', rainfall: '100', organic_matter: '0.5', land_area: '1'
  });
  const [r, setR] = useState(null);
  const [ld, setLd] = useState(false);
  const { showToast } = useToast();

  const submit = async (e) => {
    e.preventDefault();
    setLd(true);
    try {
      const q = {};
      Object.keys(f).forEach(k => { q[k] = ['crop_type', 'soil_type'].includes(k) ? f[k] : parseFloat(f[k]); });
      const d = await api.post('/predict/fertilizer', q);
      setR(d.data);
      showToast('Done!', 'success');
    } catch (e) {
      showToast('Failed', 'error');
    } finally {
      setLd(false);
    }
  };

  const ch = (e) => setF({ ...f, [e.target.name]: e.target.value });

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in">
        <h1 className="text-3xl font-bold mb-8">Fertilizer Recommendation</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Parameters</h2>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Crop</label>
                  <select name="crop_type" required className="input-field" value={f.crop_type} onChange={ch}>
                    <option value="">Select Crop</option>
                    <option value="rice">Rice</option>
                    <option value="wheat">Wheat</option>
                    <option value="corn">Corn</option>
                    <option value="cotton">Cotton</option>
                    <option value="sugarcane">Sugarcane</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Soil</label>
                  <select name="soil_type" className="input-field" value={f.soil_type} onChange={ch}>
                    <option value="clay">Clay</option>
                    <option value="loamy">Loamy</option>
                    <option value="sandy">Sandy</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  ['Nitrogen (N)', 'nitrogen'],
                  ['Phosphorus (P)', 'phosphorus'],
                  ['Potassium (K)', 'potassium'],
                  ['pH', 'ph', '0.1'],
                  ['Temp (C)', 'temperature'],
                  ['Hum %', 'humidity'],
                  ['Rain mm', 'rainfall'],
                  ['Organic %', 'organic_matter', '0.1'],
                  ['Land (ha)', 'land_area', '0.1']
                ].map(([l, n, s]) => (
                  <div key={n}>
                    <label className="block text-xs text-gray-600 mb-1">{l}</label>
                    <input type="number" name={n} step={s || '1'} className="input-field py-1.5 text-sm" value={f[n]} onChange={ch} />
                  </div>
                ))}
              </div>
              <button type="submit" disabled={ld} className="btn-primary w-full">
                {ld ? 'Analyzing...' : 'Get Recommendation'}
              </button>
            </form>
          </div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Recommendation</h2>
            {r ? (
              <div className="space-y-3">
                <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
                  <h3 className="font-semibold text-green-800 dark:text-green-300">Fertilizer</h3>
                  <p className="text-green-700 dark:text-green-400 text-lg">{r.recommended_fertilizer}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                    <p className="text-xs text-blue-600">Dosage</p>
                    <p className="font-medium text-sm">{r.dosage}</p>
                  </div>
                  <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                    <p className="text-xs text-purple-600">Confidence</p>
                    <p className="font-medium">{r.confidence_score}</p>
                  </div>
                </div>
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
                  <p className="text-xs text-yellow-700 font-semibold">Method</p>
                  <p className="text-sm">{r.application_method}</p>
                  <p className="text-xs text-gray-500 mt-1">Frequency: {r.application_frequency}</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[['N', r.nitrogen_deficiency], ['P', r.phosphorus_deficiency], ['K', r.potassium_deficiency]].map(([k, v]) => (
                    <div key={k} className="p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <p className="text-xs text-gray-500">{k} deficit</p>
                      <p className="font-semibold">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-900/30 rounded-lg">
                  <p className="text-xs text-red-700 font-semibold mb-1">Precautions</p>
                  <ul className="text-sm space-y-1">
                    {r.precautions && r.precautions.map((pr, i) => (
                      <li key={i} className="text-red-600 dark:text-red-400">- {pr}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3 bg-teal-50 dark:bg-teal-900/30 rounded-lg">
                  <p className="text-xs text-teal-700 font-semibold">Expected Improvement</p>
                  <p className="text-sm">{r.expected_improvement}</p>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-12">
                Fill parameters to get recommendation
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FertilizerRecommendation;
