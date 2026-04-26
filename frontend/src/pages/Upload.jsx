import React, { useState, useEffect } from 'react';
import { Upload, FileText, Trash2, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../api/client';

const UploadPage = () => {
  const [text, setText] = useState('');
  const [filename, setFilename] = useState('');
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' }); // type: 'success' | 'error'

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const docs = await api.getDocuments();
      setDocuments(docs);
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Failed to load documents' });
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setStatus({ type: 'error', message: 'Document text is required' });
      return;
    }

    setIsLoading(true);
    setStatus({ type: '', message: '' });

    try {
      await api.uploadDocument(text, filename || 'Untitled Document');
      setStatus({ type: 'success', message: 'Document embedded and saved successfully!' });
      setText('');
      setFilename('');
      fetchDocuments();
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Failed to process document. Is Mistral API properly configured?' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    
    try {
      await api.deleteDocument(id);
      setDocuments(prev => prev.filter(doc => doc._id !== id));
      setStatus({ type: 'success', message: 'Document deleted' });
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Failed to delete document' });
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto w-full flex-1 overflow-y-auto">
      <h1 className="text-3xl font-bold mb-2">Knowledge Base</h1>
      <p className="text-gray-400 mb-8">Add text chunks to train your vector database.</p>

      {status.message && (
        <div className={`p-4 rounded-lg mb-8 flex items-center gap-3 ${status.type === 'success' ? 'bg-green-900/30 text-green-400 border border-green-800' : 'bg-red-900/30 text-red-400 border border-red-800'}`}>
          {status.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{status.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Form */}
        <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 h-fit shadow-lg backdrop-blur-sm">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-400" />
            Upload New Content
          </h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Title / Filename</label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="e.g. Employee Handbook Ch 1"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Text Content *</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste the text content here to generate embeddings..."
                rows={8}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-none"
              ></textarea>
            </div>
            <button
              type="submit"
              disabled={isLoading || !text.trim()}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-3 rounded-lg transition-colors flex justify-center items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Embeddings...
                </>
              ) : (
                'Save to Vector Database'
              )}
            </button>
          </form>
        </div>

        {/* Document List */}
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            Stored Documents
          </h2>
          <div className="space-y-3">
            {documents.length === 0 ? (
              <div className="bg-gray-800/30 border border-gray-800 border-dashed rounded-xl p-8 text-center text-gray-500">
                No documents found. Upload something to get started.
              </div>
            ) : (
              documents.map(doc => (
                <div key={doc._id} className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex justify-between items-start group hover:border-gray-600 transition-colors">
                  <div className="flex-1 min-w-0 pr-4">
                    <h3 className="font-medium text-gray-200 truncate">{doc.filename}</h3>
                    <p className="text-sm text-gray-500 truncate mt-1">{doc.text}</p>
                    <div className="text-xs text-gray-600 mt-2 font-mono">
                      ID: {doc._id.substring(0, 8)} | Added: {new Date(doc.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(doc._id)}
                    className="text-gray-500 hover:text-red-400 p-2 rounded-lg hover:bg-red-400/10 transition-colors opacity-0 group-hover:opacity-100"
                    title="Delete document"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
