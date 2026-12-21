import apiClient from './client';

export const toggleFollowApi = async (userId) => {
  const { data } = await apiClient.post(`/users/${userId}/follow`);
  return data;
};

export const getFollowersApi = async (userId) => {
  const { data } = await apiClient.get(`/users/${userId}/followers`);
  return data;
};

export const getFollowingApi = async (userId) => {
  const { data } = await apiClient.get(`/users/${userId}/following`);
  return data;
};
