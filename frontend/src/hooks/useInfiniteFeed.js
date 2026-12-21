import { useCallback, useEffect, useRef, useState } from 'react';
import { getPostsApi } from '../api/posts.api';
import { getErrorMessage } from '../utils/validators';

/**
 * Manages cursor-based infinite feed state with duplicate prevention,
 * IntersectionObserver auto-loading, optimistic post patching, and retry recovery.
 *
 * @param {{ sort?: 'latest'|'liked'|'commented', author?: string, limit?: number, authKey?: string }} options
 */
export const useInfiniteFeed = ({ sort = 'latest', author = '', limit = 10, authKey = '' } = {}) => {
  const [posts, setPosts] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');

  // Guards prevent concurrent duplicate requests and stale responses after sort changes.
  const isFetchingRef = useRef(false);
  const requestIdRef = useRef(0);
  const sentinelRef = useRef(null);

  const fetchPage = useCallback(
    async ({ cursor = '', replace = false } = {}) => {
      if (isFetchingRef.current && !replace) return;

      const currentRequestId = ++requestIdRef.current;
      isFetchingRef.current = true;

      if (replace) {
        setIsInitialLoading(true);
        setError('');
      } else {
        setIsLoadingMore(true);
      }

      try {
        const data = await getPostsApi({ cursor, limit, sort, author });
        // Ignore outdated responses if the user switched filters mid-flight.
        if (currentRequestId !== requestIdRef.current) return;

        setPosts((prev) => {
          if (replace) {
            return data.posts;
          }
          // Deduplicate by post _id in case new posts shifted the feed while scrolling.
          const seen = new Set(prev.map((p) => p._id));
          const uniqueIncoming = data.posts.filter((p) => !seen.has(p._id));
          return [...prev, ...uniqueIncoming];
        });
        setNextCursor(data.nextCursor);
        setHasMore(Boolean(data.hasMore));
        setError('');
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) return;
        setError(getErrorMessage(err, 'Failed to load posts.'));
      } finally {
        if (currentRequestId === requestIdRef.current) {
          isFetchingRef.current = false;
          setIsInitialLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [sort, author, limit]
  );

  // Reset and fetch page 1 whenever sort, author, or auth session changes
  // (refetching on auth change ensures `likedByMe` stays accurate).
  useEffect(() => {
    setPosts([]);
    setNextCursor(null);
    setHasMore(true);
    fetchPage({ cursor: '', replace: true });
  }, [fetchPage, authKey]);

  const loadMore = useCallback(() => {
    if (!hasMore || isFetchingRef.current || !nextCursor) return;
    fetchPage({ cursor: nextCursor, replace: false });
  }, [hasMore, nextCursor, fetchPage]);

  const retry = useCallback(() => {
    if (posts.length === 0) {
      fetchPage({ cursor: '', replace: true });
    } else {
      loadMore();
    }
  }, [posts.length, fetchPage, loadMore]);

  // Automatically fetch the next page when the bottom sentinel scrolls near the viewport.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || isInitialLoading || isLoadingMore || error) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '280px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isInitialLoading, isLoadingMore, error, loadMore]);

  const prependPost = useCallback((newPost) => {
    setPosts((prev) => {
      if (prev.some((p) => p._id === newPost._id)) return prev;
      return [newPost, ...prev];
    });
  }, []);

  const updatePost = useCallback((postId, updater) => {
    setPosts((prev) =>
      prev.map((post) => (post._id === postId ? updater(post) : post))
    );
  }, []);

  return {
    posts,
    hasMore,
    isInitialLoading,
    isLoadingMore,
    error,
    sentinelRef,
    loadMore,
    retry,
    prependPost,
    updatePost,
  };
};
