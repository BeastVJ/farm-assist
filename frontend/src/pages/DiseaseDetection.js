import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { useToast } from '../utils/ToastContext';

const DiseaseDetection = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(file);
      setResult(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('image', selectedFile);
    try {
      const response = await api.post('/predict/leaf', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(response.data);
      showToast('Analysis complete', 'success');
    } catch (error) {
      showToast('Failed to analyze image', 'error');
      setResult({ error: 'Failed to analyze image. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
        <h1 className="text-3xl font-bold mb-8">🔍 Disease Detection</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Upload Leaf Image</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-green-400 transition-colors">
                <input type="file" accept="image/*" onChange={handleFileSelect} className="hidden" id="file-upload" />
                <label htmlFor="file-upload" className="cursor-pointer block">
                  {preview ? (
                    <img src={preview} alt="Preview" className="max-w-full h-48 mx-auto object-contain rounded-lg" />
                  ) : (
                    <div className="py-8">
                      <div className="text-5xl mb-3">📷</div>
                      <p className="text-gray-600 dark:text-gray-400 font-medium">Click to upload leaf image</p>
                      <p className="text-sm text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                </label>
              </div>
              <button type="submit" disabled={!selectedFile || loading} className="btn-primary w-full">
                {loading ? 'Analyzing...' : 'Analyze Disease'}
              </button>
            </form>
          </div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Analysis Results</h2>
            {result ? (
              result.error ? (
                <div className="text-red-600 p-4 bg-red-50 dark:bg-red-900/30 rounded-lg">{result.error}</div>
              ) : (
                <div className="space-y-4">
                  <div className={`p-4 rounded-lg ${result.is_healthy ? 'bg-green-50 dark:bg-green-900/30' : 'bg-red-50 dark:bg-red-900/30'}`}>
                    <h3 className={`font-semibold ${result.is_healthy ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'}`}>
                      {result.is_healthy ? '✅ ' : '⚠️ '}Disease:
                    </h3>
                    <p className={`text-lg ${result.is_healthy ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>{result.disease}</p>
                  </div>
                  {result.description && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                      <h3 className="font-semibold text-blue-800 dark:text-blue-300">Description</h3>
                      <p className="text-blue-700 dark:text-blue-400">{result.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                      <p className="text-xs text-purple-600 dark:text-purple-400">Confidence</p>
                      <p className="font-semibold">{(result.confidence * 100).toFixed(1)}%</p>
                    </div>
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                      <p className="text-xs text-indigo-600 dark:text-indigo-400">Status</p>
                      <p className="font-semibold">{result.is_healthy ? 'Healthy' : 'Needs Treatment'}</p>
                    </div>
                  </div>
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
                    <h3 className="font-semibold text-yellow-800 dark:text-yellow-300">🧪 Chemical Treatment</h3>
                    <p className="text-yellow-700 dark:text-yellow-400">{result.treatment}</p>
                  </div>
                  {result.organic_treatment && (
                    <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
                      <h3 className="font-semibold text-green-800 dark:text-green-300">🌿 Organic Treatment</h3>
                      <p className="text-green-700 dark:text-green-400">{result.organic_treatment}</p>
                    </div>
                  )}
                  {result.prevention && (
                    <div className="p-4 bg-teal-50 dark:bg-teal-900/30 rounded-lg">
                      <h3 className="font-semibold text-teal-800 dark:text-teal-300">🛡️ Prevention</h3>
                      <p className="text-teal-700 dark:text-teal-400">{result.prevention}</p>
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="text-center text-gray-500 py-12">Upload an image to see analysis results</div>
            )}
          </div>
        </div>
        <div className="mt-8 card">
          <h2 className="text-xl font-semibold mb-4">📋 Tips for Better Results</h2>
          <ul className="list-disc list-inside space-y-2 text-gray-600 dark:text-gray-400">
            <li>Take clear, well-lit photos of affected leaves</li>
            <li>Ensure the leaf fills most of the frame</li>
            <li>Avoid blurry or dark images</li>
            <li>Include both healthy and affected parts if possible</li>
            <li>Take multiple photos from different angles</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DiseaseDetection;
