import React, { useState } from 'react';
import { Search as SearchIcon, Loader2, Database } from 'lucide-react';
import { api } from '../api/client';

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setHasSearched(true);
    try {
      const response = await api.searchDocuments(query);
      setResults(response.results || response || []); // Ensure array
    } catch (error) {
      console.error(error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto w-full flex-1 overflow-y-auto">
      <h1 className="text-3xl font-bold mb-2">Vector Similarity Search</h1>
      <p className="text-gray-400 mb-8">Query the database directly using dense embeddings to see raw matches.</p>

      <form onSubmit={handleSearch} className="relative mb-8">
        <div className="relative flex items-center">
          <SearchIcon className="absolute left-4 w-5 h-5 text-gray-400" />
          <input
            type="text"
            className="w-full bg-gray-800/80 backdrop-blur-sm text-gray-100 border border-gray-700 rounded-2xl pl-12 pr-32 py-5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg shadow-lg"
            placeholder="Search for semantic concepts, ideas, or text..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="absolute right-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2 shadow-md"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
          </button>
        </div>
      </form>

      {hasSearched && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-gray-400 flex items-center gap-2 mb-4">
            <Database className="w-4 h-4" />
            Found {results.length} results based on cosine similarity
          </h2>
          
          {/* Search results */}
          {isLoading ? (
            <div className="flex justify-center items-center py-20 text-blue-500">
              <Loader2 className="w-12 h-12 animate-spin" />
            </div>
          ) : hasSearched && results.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-gray-500 py-16 bg-gray-950 rounded-2xl border border-gray-800 shadow-xl">
              <SearchIcon className="w-16 h-16 opacity-30 mb-4" />
              <p className="text-xl font-medium text-gray-300">No relevant results found.</p>
              <p className="text-sm mt-2 text-gray-500">Try a more specific query to pass the semantic similarity threshold.</p>
              <p className="text-xs mt-3 text-blue-400 bg-blue-900/20 px-3 py-1 rounded-full border border-blue-900">
                Tip: Use longer or more descriptive queries matching uploaded topics
              </p>
            </div>
          ) : (
            <div className="space-y-4 w-full">
              {results.map((result, idx) => {
                const scorePercent = result.score * 100;
                const isHighMatch = scorePercent >= 80;
                
                return (
                  <div key={idx} className={`bg-gray-800 border ${isHighMatch ? 'border-green-700/50 hover:border-green-500' : 'border-gray-700 hover:border-gray-600'} rounded-xl p-6 relative overflow-hidden group transition-colors`}>
                    <div className="absolute top-0 right-0 p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        isHighMatch 
                          ? 'bg-green-900/50 text-green-300 border-green-800/50' 
                          : 'bg-blue-900/50 text-blue-300 border-blue-800/50'
                      }`}>
                        Score: {scorePercent.toFixed(1)}% match {isHighMatch && '🔥'}
                      </span>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-200 mb-2">{result.filename || 'Unknown Document'}</h3>
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-800">
                      <p className="text-gray-300 font-serif leading-relaxed">
                        {result.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
