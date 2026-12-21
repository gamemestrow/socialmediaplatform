import { useCallback, useRef, useState } from 'react';
import { addCommentApi, toggleLikeApi } from '../api/posts.api';
import { getErrorMessage } from '../utils/validators';
import { useAuth } from './useAuth';
import { useToast } from './useToast';

/**
 * Shared optimistic mutation handlers for liking posts and adding comments.
 * Updates UI immediately, reconciles with the server payload on success, and
 * cleanly rolls back with a toast notification if the request fails.
 */
export const usePostActions = (posts, updatePost) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [likingIds, setLikingIds] = useState({});
  const likingRef = useRef(new Set());

  const handleToggleLike = useCallback(
    async (postId) => {
      if (!user || likingRef.current.has(postId)) return;

      const originalPost = posts.find((p) => p._id === postId);
      if (!originalPost) return;

      likingRef.current.add(postId);
      setLikingIds((prev) => ({ ...prev, [postId]: true }));

      const nextLiked = !originalPost.likedByMe;
      const previousSnapshot = {
        likedByMe: originalPost.likedByMe,
        likesCount: originalPost.likesCount,
        likes: originalPost.likes,
      };

      // Optimistic patch
      updatePost(postId, (post) => {
        const filteredLikes = post.likes.filter((l) => l.userId !== user.id);
        const updatedLikes = nextLiked
          ? [
              { userId: user.id, username: user.username, createdAt: new Date().toISOString() },
              ...filteredLikes,
            ]
          : filteredLikes;

        return {
          ...post,
          likedByMe: nextLiked,
          likesCount: Math.max(0, post.likesCount + (nextLiked ? 1 : -1)),
          likes: updatedLikes,
        };
      });

      try {
        const data = await toggleLikeApi(postId);
        // Reconcile with authoritative server state
        updatePost(postId, (post) => ({
          ...post,
          likedByMe: data.liked,
          likesCount: data.likesCount,
          likes: data.likes || post.likes,
        }));
      } catch (err) {
        // Roll back on failure
        updatePost(postId, (post) => ({
          ...post,
          ...previousSnapshot,
        }));
        showToast(getErrorMessage(err, 'Could not update like.'), 'error');
      } finally {
        likingRef.current.delete(postId);
        setLikingIds((prev) => {
          const next = { ...prev };
          delete next[postId];
          return next;
        });
      }
    },
    [user, posts, updatePost, showToast]
  );

  const handleAddComment = useCallback(
    async (postId, text) => {
      if (!user) return false;

      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const optimisticComment = {
        _id: tempId,
        userId: user.id,
        username: user.username,
        text,
        createdAt: new Date().toISOString(),
        isPending: true,
      };

      // Optimistic append (newest first)
      updatePost(postId, (post) => ({
        ...post,
        comments: [optimisticComment, ...(post.comments || [])],
        commentsCount: (post.commentsCount || 0) + 1,
      }));

      try {
        const data = await addCommentApi(postId, text);
        // Replace temporary comment with persisted comment from server
        updatePost(postId, (post) => ({
          ...post,
          comments: (post.comments || []).map((c) =>
            c._id === tempId ? data.comment : c
          ),
          commentsCount: data.commentsCount,
        }));
        return true;
      } catch (err) {
        // Roll back optimistic comment
        updatePost(postId, (post) => ({
          ...post,
          comments: (post.comments || []).filter((c) => c._id !== tempId),
          commentsCount: Math.max(0, (post.commentsCount || 1) - 1),
        }));
        showToast(getErrorMessage(err, 'Could not post comment.'), 'error');
        return false;
      }
    },
    [user, updatePost, showToast]
  );

  return {
    likingIds,
    handleToggleLike,
    handleAddComment,
  };
};
