import api from './api';

export const getConnections = async () => {
  const { data } = await api.get('/connections');
  return data;
};

export const getPendingRequests = async () => {
  const { data } = await api.get('/connections/pending');
  return data;
};

export const sendRequest = async (userId) => {
  const { data } = await api.post(`/connections/request/${userId}`);
  return data;
};

export const handleRequest = async (connectionId, action) => {
  const { data } = await api.put(`/connections/handle/${connectionId}`, { action });
  return data;
};
