import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import { api } from '../api/client';

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await api.askQuestion(userMsg.content);
      
      const aiMsg = { 
        role: 'ai', 
        content: response.answer,
        context: response.context 
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        role: 'system', 
        content: 'Error communicating with server. Make sure the backend and Mistral API are running/configured.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 border-l border-gray-800">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-800 bg-gray-900 shadow-sm flex-shrink-0 z-10">
        <h2 className="text-xl font-semibold">Chat with your Documents</h2>
        <p className="text-sm text-gray-400">Powered by Mistral AI & Vector Search</p>
      </div>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto w-full max-w-4xl mx-auto px-4 py-6 scroll-smooth">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
            <Bot className="w-16 h-16 opacity-50" />
            <p className="text-lg">Ask a question based on uploaded documents.</p>
          </div>
        ) : (
          <div className="space-y-6 pb-20">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-4 p-4 rounded-xl ${msg.role === 'user' ? 'bg-gray-800 ml-12' : msg.role === 'ai' ? 'bg-blue-900/20 mr-12 border border-blue-900/30' : 'bg-red-900/20 text-red-400'}`}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  {msg.role === 'user' ? (
                    <div className="bg-gray-600 rounded-full p-1.5"><User className="w-5 h-5 text-gray-200" /></div>
                  ) : msg.role === 'ai' ? (
                    <div className="bg-blue-600 rounded-full p-1.5"><Bot className="w-5 h-5 text-white" /></div>
                  ) : null}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="prose prose-invert max-w-none">
                    <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  {msg.context && msg.context.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-700/50">
                      <details className="text-sm text-gray-400 cursor-pointer group">
                        <summary className="hover:text-gray-300 transition-colors">View Retrieved Context ({msg.context.length} sources)</summary>
                        <div className="mt-3 space-y-3 cursor-text">
                          {msg.context.map((ctx, j) => (
                            <div key={j} className="bg-gray-800/80 p-3 rounded-lg border border-gray-700">
                              <span className="text-xs font-mono text-blue-400 block mb-1">Source: {ctx.filename} (Score: {ctx.score.toFixed(3)})</span>
                              <p className="text-gray-300 text-xs italic">
                                "{ctx.text.length > 200 ? ctx.text.substring(0, 200) + '...' : ctx.text}"
                              </p>
                            </div>
                          ))}
                        </div>
                      </details>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-4 p-4 rounded-xl bg-blue-900/10 mr-12">
                <div className="w-8 h-8 rounded-full flex flex-shrink-0 mt-1 items-center justify-center bg-blue-600">
                  <Bot className="w-5 h-5 text-white animate-pulse" />
                </div>
                <div className="flex items-center">
                  <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                  <span className="ml-3 text-gray-400">AI is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Form */}
      <div className="p-4 bg-gray-900 border-t border-gray-800 z-10 w-full max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            className="w-full bg-gray-800 text-gray-100 border border-gray-700 rounded-full pl-6 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-md mt-[-20px]"
            style={{ transform: 'translateY(-10px)' }}
            placeholder="Ask anything about your documents..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white p-2.5 rounded-full transition-all flex items-center justify-center shadow-sm"
            style={{ transform: 'translateY(-10px)' }}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
