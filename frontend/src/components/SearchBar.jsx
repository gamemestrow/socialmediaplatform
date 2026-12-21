import { Box, IconButton, InputBase } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

/**
 * Top search bar matching the TaskPlanet Social reference:
 * rounded dark input with crisp border paired with a circular blue-outlined search button.
 */
const SearchBar = ({ value, onChange, onSubmit, onClear }) => {
  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search posts and users"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          minHeight: 46,
          pl: 2,
          pr: 1,
          borderRadius: '14px',
          backgroundColor: 'var(--bg-surface)',
          border: '1.5px solid var(--border)',
          transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
          '&:hover': {
            borderColor: 'var(--border-strong)',
          },
          '&:focus-within': {
            borderColor: 'var(--accent)',
            boxShadow: '0 0 0 3px var(--accent-tint)',
          },
        }}
      >
        <InputBase
          fullWidth
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search users, posts, #hashtags..."
          inputProps={{
            'aria-label': 'Search users, posts, or hashtags',
          }}
          sx={{
            fontSize: '0.9375rem',
            color: 'var(--text-primary)',
            '& input::placeholder': {
              color: 'var(--text-muted)',
              opacity: 1,
            },
          }}
        />
        {value && (
          <IconButton
            aria-label="Clear search"
            onClick={onClear}
            size="small"
            sx={{
              color: 'var(--text-secondary)',
              width: 32,
              height: 32,
              '&:hover': {
                color: 'var(--text-primary)',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
              },
            }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      <IconButton
        type="submit"
        aria-label="Search"
        sx={{
          width: 46,
          height: 46,
          flexShrink: 0,
          borderRadius: '50%',
          backgroundColor: 'var(--bg-surface)',
          border: '1.5px solid var(--accent)',
          color: 'var(--accent)',
          boxShadow: '0 0 12px rgba(31, 123, 255, 0.16)',
          transition:
            'background-color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast)',
          '&:hover': {
            backgroundColor: 'var(--accent-tint)',
            boxShadow: '0 0 16px rgba(31, 123, 255, 0.3)',
            transform: 'scale(1.03)',
          },
        }}
      >
        <SearchRoundedIcon fontSize="small" />
      </IconButton>
    </Box>
  );
};

export default SearchBar;
