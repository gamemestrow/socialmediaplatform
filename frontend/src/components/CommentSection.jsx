import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
} from '@mui/material';
import UserAvatar from './UserAvatar';
import { timeAgo } from '../utils/timeAgo';
import { useAuth } from '../hooks/useAuth';

const INITIAL_VISIBLE_COUNT = 3;

/**
 * Expandable inline comment thread with optimistic submission.
 * Always displays commenter usernames and supports expanding long lists.
 */
const CommentSection = ({ comments = [], onAddComment, onRequireAuth }) => {
  const { isAuthenticated, user } = useAuth();
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [inputError, setInputError] = useState('');

  const visibleComments = showAll
    ? comments
    : comments.slice(0, INITIAL_VISIBLE_COUNT);
  const hiddenCount = Math.max(0, comments.length - INITIAL_VISIBLE_COUNT);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      onRequireAuth('comment on posts');
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) {
      setInputError('Please write a comment first.');
      return;
    }
    if (trimmed.length > 500) {
      setInputError('Comment must be 500 characters or less.');
      return;
    }

    setInputError('');
    setSubmitting(true);
    const previousText = text;
    setText('');

    const ok = await onAddComment(trimmed);
    if (!ok) {
      // Restore draft if the optimistic request failed and rolled back.
      setText(previousText);
    }
    setSubmitting(false);
  };

  return (
    <Box
      sx={{
        pt: 2,
        borderTop: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      {/* Inline comment input */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}
      >
        <UserAvatar
          username={user?.username || '?'}
          size={34}
          sx={{ mt: 0.5 }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            <TextField
              fullWidth
              size="small"
              placeholder={
                isAuthenticated ? 'Write a comment...' : 'Log in to write a comment'
              }
              value={text}
              onFocus={() => {
                if (!isAuthenticated) {
                  onRequireAuth('comment on posts');
                }
              }}
              onChange={(e) => {
                setText(e.target.value);
                if (inputError) setInputError('');
              }}
              inputProps={{
                maxLength: 500,
                'aria-label': 'Write a comment',
              }}
              error={Boolean(inputError)}
              helperText={inputError || undefined}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  minHeight: 42,
                  fontSize: '0.875rem',
                },
              }}
            />
            <Button
              type="submit"
              variant="outlined"
              disabled={submitting || (isAuthenticated && !text.trim())}
              sx={{
                minHeight: 42,
                px: 2,
                borderRadius: '999px',
                borderColor: text.trim() ? 'var(--accent)' : 'var(--border-strong)',
                color: text.trim() ? 'var(--accent)' : 'var(--text-secondary)',
                flexShrink: 0,
              }}
            >
              {submitting ? <CircularProgress size={16} color="inherit" /> : 'Post'}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Comments list */}
      {comments.length === 0 ? (
        <Typography
          variant="caption"
          sx={{ color: 'var(--text-muted)', textAlign: 'center', py: 1 }}
        >
          No comments yet. Start the conversation!
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {visibleComments.map((comment) => (
            <Box
              key={comment._id}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.5,
                opacity: comment.isPending ? 0.72 : 1,
                transition: 'opacity var(--transition-fast)',
              }}
            >
              <UserAvatar username={comment.username} size={32} />
              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                  backgroundColor: 'var(--bg-raised)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  px: 1.5,
                  py: 1,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 1,
                    mb: 0.25,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    noWrap
                    sx={{
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {comment.username}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    {comment.isPending ? 'Posting...' : timeAgo(comment.createdAt)}
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.875rem',
                    lineHeight: 1.5,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {comment.text}
                </Typography>
              </Box>
            </Box>
          ))}

          {hiddenCount > 0 && !showAll && (
            <Button
              variant="text"
              size="small"
              onClick={() => setShowAll(true)}
              sx={{
                alignSelf: 'flex-start',
                color: 'var(--accent)',
                minHeight: 36,
                px: 1,
                fontWeight: 600,
              }}
            >
              View all {comments.length} comments
            </Button>
          )}
          {showAll && comments.length > INITIAL_VISIBLE_COUNT && (
            <Button
              variant="text"
              size="small"
              onClick={() => setShowAll(false)}
              sx={{
                alignSelf: 'flex-start',
                color: 'var(--text-secondary)',
                minHeight: 36,
                px: 1,
              }}
            >
              Show fewer comments
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
};

export default CommentSection;
