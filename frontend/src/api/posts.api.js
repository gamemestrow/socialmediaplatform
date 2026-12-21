import apiClient from './client';

export const getPostsApi = async ({ cursor = '', limit = 10, sort = 'latest', author = '' } = {}) => {
  const params = { limit, sort };
  if (cursor) params.cursor = cursor;
  if (author) params.author = author;
  const { data } = await apiClient.get('/posts', { params });
  return data;
};

export const getAuthorStatsApi = async (userId) => {
  const { data } = await apiClient.get(`/posts/author/${userId}/stats`);
  return data;
};

export const createPostApi = async ({ text, imageFile, onUploadProgress }) => {
  const formData = new FormData();
  if (text && text.trim()) {
    formData.append('text', text.trim());
  }
  if (imageFile) {
    formData.append('image', imageFile);
  }

  const { data } = await apiClient.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return data;
};

export const toggleLikeApi = async (postId) => {
  const { data } = await apiClient.post(`/posts/${postId}/like`);
  return data;
};

export const addCommentApi = async (postId, text) => {
  const { data } = await apiClient.post(`/posts/${postId}/comments`, { text });
  return data;
};

export const getCommentsApi = async (postId) => {
  const { data } = await apiClient.get(`/posts/${postId}/comments`);
  return data;
};
