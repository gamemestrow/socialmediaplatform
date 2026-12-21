import { useCallback, useEffect, useRef, useState } from 'react';
import { toggleFollowApi } from '../api/users.api';
import { getErrorMessage } from '../utils/validators';
import { useAuth } from './useAuth';
import { useToast } from './useToast';

/**
 * Backend-backed follow/unfollow manager with optimistic UI updates and rollback.
 * Stores local override flags keyed by target userId so all cards for the same
 * author update together instantaneously.
 */
export const useFollows = () => {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [followMap, setFollowMap] = useState({});
  const inFlightRef = useRef(new Set());

  // Reset cached overrides whenever the signed-in account changes.
  useEffect(() => {
    setFollowMap({});
    inFlightRef.current.clear();
  }, [user?.id]);

  const isFollowing = useCallback(
    (targetUserId, fallback = false) => {
      if (!targetUserId || !isAuthenticated) return false;
      if (Object.prototype.hasOwnProperty.call(followMap, targetUserId)) {
        return Boolean(followMap[targetUserId]);
      }
      return Boolean(fallback);
    },
    [followMap, isAuthenticated]
  );

  const toggleFollow = useCallback(
    async (targetUserId, targetUsername = 'user', currentState = undefined) => {
      if (!isAuthenticated || !user?.id || !targetUserId || targetUserId === user.id) {
        return null;
      }
      if (inFlightRef.current.has(targetUserId)) {
        return null;
      }

      const prevFollowed =
        currentState !== undefined
          ? Boolean(currentState)
          : Boolean(followMap[targetUserId]);
      const nextFollowed = !prevFollowed;

      inFlightRef.current.add(targetUserId);
      setFollowMap((prev) => ({ ...prev, [targetUserId]: nextFollowed }));

      try {
        const data = await toggleFollowApi(targetUserId);
        setFollowMap((prev) => ({ ...prev, [targetUserId]: Boolean(data.following) }));
        showToast(
          data.following
            ? `Following @${targetUsername}`
            : `Unfollowed @${targetUsername}`,
          data.following ? 'success' : 'info'
        );
        return data;
      } catch (err) {
        // Roll back optimistic state on error.
        setFollowMap((prev) => ({ ...prev, [targetUserId]: prevFollowed }));
        showToast(getErrorMessage(err, 'Could not update follow status.'), 'error');
        return null;
      } finally {
        inFlightRef.current.delete(targetUserId);
      }
    },
    [isAuthenticated, user?.id, followMap, showToast]
  );

  return { isFollowing, toggleFollow };
};
