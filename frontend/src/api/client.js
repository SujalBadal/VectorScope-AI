import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';

const client = axios.create({
  baseURL: API_BASE_URL,
});

export const api = {
  uploadDocument: async (text, filename) => {
    const response = await client.post('/doc/insert', { text, filename });
    return response.data;
  },
  
  getDocuments: async () => {
    const response = await client.get('/doc/list');
    return response.data;
  },
  
  deleteDocument: async (id) => {
    const response = await client.delete(`/doc/delete/${id}`);
    return response.data;
  },
  
  askQuestion: async (question) => {
    const response = await client.post('/doc/ask', { question });
    return response.data;
  },
  
  searchDocuments: async (query) => {
    const response = await client.get(`/search?q=${query}`);
    return response.data; // expects { results: [...] }
  },
  
  getVectors: async () => {
    const response = await client.get('/api/vectors');
    return response.data;
  },

  queryVectors: async (question) => {
    const response = await client.post('/api/vectors/query', { question });
    return response.data;
  }
};
