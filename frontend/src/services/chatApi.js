import api from './api';

export const fetchMessages = async (userId) => {
  const { data } = await api.get(`/chat/${userId}`);
  return data;
};

export const sendMessage = async (messageData) => {
  const { data } = await api.post('/chat', messageData);
  return data;
};

export const sendEncryptedImage = async (formData) => {
  const { data } = await api.post('/chat/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return data;
};
