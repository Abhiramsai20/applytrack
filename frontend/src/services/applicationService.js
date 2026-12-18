import api from './api';

export const applicationService = {
  async getStats() {
    const { data } = await api.get('/applications/stats');
    return data.data;
  },

  async getAll(params = {}) {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined && value !== 'All') {
        cleanParams[key] = value;
      }
    });

    const { data } = await api.get('/applications', { params: cleanParams });
    return data.data;
  },

  async getById(id) {
    const { data } = await api.get(`/applications/${id}`);
    return data.data.application;
  },

  async create(payload) {
    const { data } = await api.post('/applications', payload);
    return data.data.application;
  },

  async update(id, payload) {
    const { data } = await api.put(`/applications/${id}`, payload);
    return data.data.application;
  },

  async remove(id) {
    const { data } = await api.delete(`/applications/${id}`);
    return data;
  },
};
