import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { CardSkeleton } from '../components/Skeleton';

const Dashboard = () => {
  const [weather, setW] = useState(null);
  const [market, setM] = useState(null);
  const [loading, setL] = useState(true);
  const [city, setC] = useState('Delhi');

  useEffect(() => {
    const fetchData = async () => {
      setL(true);
      try {
        const [w, m] = await Promise.allSettled([
          api.get('/weather?city='+city), api.get('/market?city='+city)
        ]);
        if (w.status==='fulfilled') setW(w.value.data);
        if (m.status==='fulfilled') setM(m.value.data);
      } finally { setL(false); }
    };
    fetchData();
  }, [city]);

  const features = [
    {to:'/disease-detection',icon:'🔍',title:'Disease Detection',desc:'Upload leaf images for AI analysis',color:'from-red-500 to-pink-500'},
    {to:'/fertilizer',icon:'💧',title:'Fertilizer Guide',desc:'Get personalized recommendations',color:'from-green-500 to-emerald-500'},
    {to:'/pest-alerts',icon:'🐛',title:'Pest Alerts',desc:'Detect & manage pest attacks',color:'from-yellow-500 to-orange-500'},
    {to:'/price-prediction',icon:'📊',title:'Price Prediction',desc:'Forecast crop prices',color:'from-blue-500 to-indigo-500'},
    {to:'/crop-suggestion',icon:'🌱',title:'Crop Suggestion',desc:'Best crops for your farm',color:'from-teal-500 to-green-500'},
    {to:'/weather',icon:'🌤️',title:'Weather',desc:'Detailed weather forecast',color:'from-cyan-500 to-blue-500'},
    {to:'/market-prices',icon:'💰',title:'Market Prices',desc:'Live mandi prices',color:'from-purple-500 to-violet-500'},
    {to:'/government-schemes',icon:'🏛️',title:'Gov Schemes',desc:'Farmer welfare programs',color:'from-rose-500 to-red-500'},
    {to:'/farm-news',icon:'📰',title:'Farm News',desc:'Latest agriculture updates',color:'from-amber-500 to-yellow-500'},
  ];

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
        <div className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-2xl p-8 mb-8 text-white shadow-xl">
          <h1 className="text-3xl font-bold mb-2">Welcome to Farm Assist</h1>
          <p className="text-green-100 text-lg">Your AI-powered smart farming assistant</p>
        </div>
        <div className="mb-6">
          <select value={city} onChange={e=>setC(e.target.value)} className="input-field max-w-xs">
            {['Delhi','Mumbai','Bangalore','Chennai','Kolkata','Pune','Lucknow'].map(c=><option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Weather</h2>
            {loading ? <CardSkeleton /> : weather ? (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-medium">{weather.city}</span>
                  <span className="text-3xl font-bold text-green-600">{weather.temperature} C</span>
                </div>
                <p className="text-gray-600 capitalize mb-4">{weather.description}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-blue-50 rounded-lg"><p className="text-xs text-blue-600">Humidity</p><p className="font-semibold">{weather.humidity}%</p></div>
                  <div className="p-3 bg-green-50 rounded-lg"><p className="text-xs text-green-600">Wind</p><p className="font-semibold">{weather.wind_speed} m/s</p></div>
                </div>
                <Link to="/weather" className="mt-3 inline-block text-sm text-green-600">View full forecast</Link>
              </div>
            ) : <p className="text-gray-500 text-center py-4">Unavailable</p>}
          </div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Market Prices</h2>
            {loading ? <CardSkeleton /> : market?.prices ? (
              <div>
                {Object.entries(market.prices).slice(0,5).map(([crop,p])=>(
                  <div key={crop} className="flex justify-between py-2 border-b last:border-0">
                    <span className="capitalize font-medium">{crop}</span>
                    <span className="font-semibold text-green-600">Rs {p.modal}</span>
                  </div>
                ))}
                <Link to="/market-prices" className="mt-3 inline-block text-sm text-green-600">View all</Link>
              </div>
            ) : <p className="text-gray-500 text-center py-4">Unavailable</p>}
          </div>
        </div>
        <h2 className="text-2xl font-semibold mb-6">Smart Farming Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(f=>(
            <Link key={f.to} to={f.to} className="group">
              <div className="card hover:shadow-xl transform hover:-translate-y-1 transition-all">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl mb-4`}>{f.icon}</div>
                <h3 className="text-lg font-semibold group-hover:text-green-600">{f.title}</h3>
                <p className="text-gray-600 text-sm mt-1">{f.desc}</p>
                <span className="inline-block mt-3 text-sm text-green-600 font-medium">Explore</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
