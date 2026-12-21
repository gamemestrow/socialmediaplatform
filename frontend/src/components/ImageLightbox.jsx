import { Box, Dialog, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

/**
 * Full-screen lightbox modal for inspecting post images at higher resolution.
 * Supports clicking the backdrop or pressing Escape to close.
 */
const ImageLightbox = ({ src, alt = 'Post image', open, onClose }) => {
  if (!src) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: 'transparent',
          border: 'none',
          boxShadow: 'none',
          overflow: 'visible',
          m: { xs: 1, sm: 3 },
        },
      }}
      slotProps={{
        backdrop: {
          sx: { backgroundColor: 'rgba(5, 7, 14, 0.92)' },
        },
      }}
    >
      <Box
        onClick={onClose}
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '50vh',
        }}
      >
        <IconButton
          aria-label="Close image preview"
          onClick={onClose}
          sx={{
            position: 'fixed',
            top: 16,
            right: 16,
            zIndex: 10,
            backgroundColor: 'rgba(20, 27, 48, 0.9)',
            border: '1px solid var(--border-strong)',
            color: '#FFFFFF',
            '&:hover': { backgroundColor: 'var(--bg-raised)' },
          }}
        >
          <CloseIcon />
        </IconButton>

        <Box
          component="img"
          src={src}
          alt={alt}
          onClick={(e) => e.stopPropagation()}
          sx={{
            maxWidth: '100%',
            maxHeight: '86vh',
            objectFit: 'contain',
            borderRadius: '14px',
            border: '1px solid var(--border)',
            boxShadow: '0 24px 64px rgba(0, 0, 0, 0.65)',
          }}
        />
      </Box>
    </Dialog>
  );
};

export default ImageLightbox;
