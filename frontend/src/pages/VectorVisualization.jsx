import React, { useState, useEffect } from 'react';
import { Loader2, Activity, Search } from 'lucide-react';
import { api } from '../api/client';
import VectorCanvas from '../components/VectorCanvas';

const VectorVisualization = () => {
  const [vectors, setVectors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Specific query states
  const [searchQuery, setSearchQuery] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [queryState, setQueryState] = useState(null); // { queryEmbedding: [], topK: [] }

  useEffect(() => {
    fetchVectors();
  }, []);

  const fetchVectors = async () => {
    try {
      const data = await api.getVectors();
      setVectors(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch vector data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setQueryState(null);
      return;
    }
    
    setIsQuerying(true);
    try {
      const result = await api.queryVectors(searchQuery);
      setQueryState(result);
    } catch (err) {
      console.error('Failed to query vectors', err);
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 text-gray-100 p-8 w-full max-h-screen">
      <div className="flex items-center justify-between gap-3 mb-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <Activity className="w-8 h-8 text-blue-400" />
          <div>
            <h1 className="text-3xl font-bold">Vector Visualization</h1>
            <p className="text-gray-400 mt-1">Interactive real-time 2D animated semantic space mapping</p>
          </div>
        </div>

        {/* Dynamic Query Injection Box */}
        <form onSubmit={handleSearch} className="relative w-full max-w-md">
          <input
            type="text"
            className="w-full bg-gray-800 text-gray-100 border border-gray-700 rounded-full pl-6 pr-14 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-lg"
            placeholder="Search concepts to visualize links..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            type="submit"
            disabled={isQuerying || !searchQuery.trim()}
            className="absolute right-2 top-1.5 bottom-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white p-2 rounded-full transition-all flex items-center justify-center"
          >
            {isQuerying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </button>
        </form>
      </div>

      <div className="flex-1 rounded-2xl shadow-2xl overflow-hidden relative border border-gray-800 bg-black min-h-[500px]">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
            <p>Booting dynamic canvas engine...</p>
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 bg-red-900/10">
            <p>{error}</p>
          </div>
        ) : vectors.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 bg-gray-900/50">
            <p className="text-lg">No vectors found in the matrix.</p>
            <p className="text-sm mt-2">Upload some documents in the "Manage Documents" tab to ignite the particles.</p>
          </div>
        ) : (
          <VectorCanvas data={vectors} queryState={queryState} />
        )}
      </div>
    </div>
  );
};

export default VectorVisualization;
