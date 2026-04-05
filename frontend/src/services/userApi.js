import api from './api';

export const getUserProfile = async (id) => {
  const { data } = await api.get(`/users/${id}`);
  return data;
};

export const updateUserProfile = async (profileData) => {
  const { data } = await api.put('/users/profile', profileData);
  return data;
};

export const searchUsers = async (query) => {
  const { data } = await api.get(`/users/search?q=${query}`);
  return data;
};
