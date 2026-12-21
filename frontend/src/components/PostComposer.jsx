import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputBase,
  LinearProgress,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import CloseIcon from '@mui/icons-material/Close';
import { createPostApi } from '../api/posts.api';
import { getErrorMessage, validateImageFile } from '../utils/validators';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const MAX_TEXT_LENGTH = 2000;

/**
 * "Create Post" card styled directly after the TaskPlanet dark composer:
 * bold heading, underline multiline field, photo picker icon in `--accent`,
 * removable image preview, upload progress, and outlined pill "Post" button.
 */
const PostComposer = forwardRef(({ onPostCreated, onRequireAuth }, ref) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const cardRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  // Expose scroll-and-focus control for the mobile floating "+" button.
  useImperativeHandle(ref, () => ({
    focusComposer: () => {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 280);
    },
  }));

  // Clean up object URL previews to avoid leaking browser memory.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    // Reset input value so picking the same file again triggers onChange.
    event.target.value = '';
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setError('');
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    setError('');
  };

  const handleAttachClick = () => {
    if (!isAuthenticated) {
      onRequireAuth('upload images and create posts');
      return;
    }
    fileInputRef.current?.click();
  };

  const canPost = (text.trim().length > 0 || Boolean(imageFile)) && !isSubmitting;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      onRequireAuth('create a post');
      return;
    }

    if (!text.trim() && !imageFile) {
      setError('Add some text or attach an image before posting.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    setUploadProgress(imageFile ? 10 : 0);

    try {
      const data = await createPostApi({
        text,
        imageFile,
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(pct);
          }
        },
      });

      // Clear composer and prepend the new post instantly.
      setText('');
      handleRemoveImage();
      setUploadProgress(0);
      onPostCreated(data.post);
      showToast('Post published!', 'success');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not publish your post.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Paper
      ref={cardRef}
      component="form"
      onSubmit={handleSubmit}
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3 },
        borderRadius: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography
          variant="h3"
          sx={{
            fontSize: { xs: '1.25rem', sm: '1.375rem' },
            fontWeight: 700,
            color: 'var(--text-primary)',
          }}
        >
          Create Post
        </Typography>

        {text.length > MAX_TEXT_LENGTH - 250 && (
          <Typography
            variant="caption"
            sx={{
              color:
                text.length >= MAX_TEXT_LENGTH ? 'var(--danger)' : 'var(--text-secondary)',
            }}
          >
            {text.length}/{MAX_TEXT_LENGTH}
          </Typography>
        )}
      </Box>

      {/* Underline multiline input matching the reference aesthetic */}
      <Box
        sx={{
          borderBottom: '1.5px solid var(--border-strong)',
          transition: 'border-color var(--transition-fast)',
          pb: 1,
          '&:focus-within': {
            borderColor: 'var(--accent)',
          },
        }}
      >
        <InputBase
          inputRef={inputRef}
          multiline
          minRows={2}
          maxRows={8}
          fullWidth
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          onFocus={() => {
            if (!isAuthenticated) {
              onRequireAuth('create a post');
            }
          }}
          placeholder="What's on your mind?"
          inputProps={{
            maxLength: MAX_TEXT_LENGTH,
            'aria-label': "What's on your mind?",
          }}
          sx={{
            fontSize: { xs: '0.96875rem', sm: '1rem' },
            lineHeight: 1.6,
            color: 'var(--text-primary)',
            '& textarea::placeholder': {
              color: 'var(--text-muted)',
              opacity: 1,
            },
          }}
        />
      </Box>

      {/* Image preview */}
      {previewUrl && (
        <Box
          sx={{
            position: 'relative',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--bg-page)',
          }}
        >
          <Box
            component="img"
            src={previewUrl}
            alt="Selected attachment preview"
            sx={{
              display: 'block',
              width: '100%',
              maxHeight: 360,
              objectFit: 'cover',
            }}
          />
          <IconButton
            aria-label="Remove attached image"
            onClick={handleRemoveImage}
            disabled={isSubmitting}
            size="small"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              width: 36,
              height: 36,
              backgroundColor: 'rgba(9, 11, 23, 0.85)',
              border: '1px solid var(--border-strong)',
              color: '#FFFFFF',
              '&:hover': { backgroundColor: 'rgba(255, 92, 108, 0.9)' },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {isSubmitting && imageFile && (
        <LinearProgress
          variant={uploadProgress > 0 && uploadProgress < 100 ? 'determinate' : 'indeterminate'}
          value={uploadProgress}
          sx={{
            height: 6,
            borderRadius: 999,
            backgroundColor: 'var(--bg-raised)',
            '& .MuiLinearProgress-bar': { backgroundColor: 'var(--accent)' },
          }}
        />
      )}

      {error && (
        <Alert severity="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Bottom composer actions */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            hidden
            onChange={handleFileChange}
          />
          <Tooltip title="Attach image (max 5 MB)">
            <IconButton
              aria-label="Attach image"
              onClick={handleAttachClick}
              disabled={isSubmitting}
              sx={{
                minWidth: 44,
                minHeight: 44,
                color: 'var(--accent)',
                borderRadius: '12px',
                '&:hover': { backgroundColor: 'var(--accent-tint)' },
              }}
            >
              <PhotoCameraOutlinedIcon />
            </IconButton>
          </Tooltip>
          {imageFile && (
            <Typography
              variant="caption"
              noWrap
              sx={{ color: 'var(--text-secondary)', maxWidth: { xs: 140, sm: 240 } }}
            >
              {imageFile.name}
            </Typography>
          )}
        </Box>

        <Button
          type="submit"
          variant="outlined"
          disabled={isAuthenticated && !canPost}
          startIcon={
            isSubmitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <SendRoundedIcon sx={{ fontSize: 18 }} />
            )
          }
          sx={{
            borderRadius: '999px',
            minHeight: 44,
            px: 3,
            fontWeight: 600,
            borderWidth: 1.5,
            color: canPost || !isAuthenticated ? '#FFFFFF' : 'var(--text-muted)',
            borderColor: canPost || !isAuthenticated ? 'rgba(255, 255, 255, 0.72)' : 'var(--border)',
            backgroundColor: canPost || !isAuthenticated ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
            '&:hover': {
              borderWidth: 1.5,
              borderColor: 'var(--accent)',
              backgroundColor: 'var(--accent-tint)',
              boxShadow: '0 0 12px rgba(31, 123, 255, 0.22)',
              color: '#FFFFFF',
            },
            '&.Mui-disabled': {
              borderWidth: 1.5,
              borderColor: 'var(--border)',
              color: 'var(--text-muted)',
            },
          }}
        >
          {isSubmitting ? 'Posting...' : 'Post'}
        </Button>
      </Box>
    </Paper>
  );
});

PostComposer.displayName = 'PostComposer';

export default PostComposer;
