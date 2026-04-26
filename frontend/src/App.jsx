import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Bot, Upload, Search as SearchIcon, Activity } from 'lucide-react';
import Chat from './pages/Chat';
import UploadPage from './pages/Upload';
import SearchPage from './pages/Search';
import VectorVisualization from './pages/VectorVisualization';

function App() {
  return (
    <Router>
      <div className="flex h-screen overflow-hidden bg-gray-900 text-gray-100">
        
        {/* Sidebar */}
        <div className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col p-4 flex-shrink-0">
          <div className="flex items-center gap-2 mb-8 px-2 mt-2 font-bold text-xl text-blue-400">
            <Bot className="w-6 h-6" />
            <span>RAG Engine</span>
          </div>

          <nav className="flex-1 space-y-2">
            <Link to="/" className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-800 transition-colors text-gray-300 hover:text-white">
              <Bot className="w-5 h-5" />
              Chat Assistant
            </Link>
            <Link to="/upload" className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-800 transition-colors text-gray-300 hover:text-white">
              <Upload className="w-5 h-5" />
              Manage Documents
            </Link>
            <Link to="/search" className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-800 transition-colors text-gray-300 hover:text-white">
              <SearchIcon className="w-5 h-5" />
              Vector Search
            </Link>
            <Link to="/visualize" className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-800 transition-colors text-gray-300 hover:text-white">
              <Activity className="w-5 h-5" />
              Visualize Vectors
            </Link>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <Routes>
            <Route path="/" element={<Chat />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/visualize" element={<VectorVisualization />} />
          </Routes>
        </div>

      </div>
    </Router>
  );
}

export default App;
