import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { CardSkeleton } from '../components/Skeleton';

const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Pune', 'Lucknow', 'Hyderabad', 'Ahmedabad'];

const Weather = () => {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [city, setCity] = useState('Delhi');
  const [loading, setLoading] = useState(true);

  const fetchWeather = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/weather?city=${city}`);
      setWeather(res.data);
      const fcRes = await api.get(`/weather?city=${city}&forecast=true`);
      setForecast(fcRes.data.forecast);
    } catch (err) {
      console.error('Weather fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [city]);

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          <CardSkeleton /> <CardSkeleton count={3} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">🌤️ Weather</h1>
          <button onClick={fetchWeather} className="btn-secondary text-sm">🔄 Refresh</button>
        </div>

        <div className="mb-6">
          <select value={city} onChange={e => setCity(e.target.value)} className="input-field max-w-xs">
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {weather && (
          <div className="card mb-8">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{weather.city}</h2>
                <p className="text-gray-500 dark:text-gray-400 capitalize mt-1">{weather.description}</p>
              </div>
              <div className="text-right">
                <div className="text-5xl font-bold text-green-600 dark:text-green-400">{weather.temperature}°C</div>
                <p className="text-gray-500 dark:text-gray-400">Feels like {weather.feels_like}°C</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg"><p className="text-sm text-blue-600 dark:text-blue-400">Humidity</p><p className="font-semibold">{weather.humidity}%</p></div>
              <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-lg"><p className="text-sm text-green-600 dark:text-green-400">Wind</p><p className="font-semibold">{weather.wind_speed} m/s</p></div>
              <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg"><p className="text-sm text-purple-600 dark:text-purple-400">Pressure</p><p className="font-semibold">{weather.pressure} hPa</p></div>
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg"><p className="text-sm text-yellow-600 dark:text-yellow-400">UV Index</p><p className="font-semibold">{weather.uv_index || 'N/A'}</p></div>
              <div className="p-3 bg-orange-50 dark:bg-orange-900/30 rounded-lg"><p className="text-sm text-orange-600 dark:text-orange-400">Sunrise</p><p className="font-semibold">{weather.sunrise}</p></div>
              <div className="p-3 bg-pink-50 dark:bg-pink-900/30 rounded-lg"><p className="text-sm text-pink-600 dark:text-pink-400">Sunset</p><p className="font-semibold">{weather.sunset}</p></div>
            </div>
          </div>
        )}

        {forecast && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">7-Day Forecast</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {forecast.map((day, i) => (
                <div key={i} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center hover:shadow-md transition-shadow">
                  <p className="font-medium text-gray-800 dark:text-white">{day.day}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{day.date}</p>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400 my-2">{day.temp_max}°/{day.temp_min}°</div>
                  <p className="text-sm capitalize text-gray-600 dark:text-gray-400">{day.description}</p>
                  <p className="text-xs text-gray-500 mt-1">💧 {day.humidity}%</p>
                  {day.rain_probability && <p className="text-xs text-blue-500">🌧️ {day.rain_probability}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Weather;
