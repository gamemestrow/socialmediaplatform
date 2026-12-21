import { Box, ButtonBase } from '@mui/material';

const FILTER_OPTIONS = [
  { value: 'latest', label: 'All Post' },
  { value: 'liked', label: 'Most Liked' },
  { value: 'commented', label: 'Most Commented' },
];

/**
 * Horizontally scrollable sort-filter chip row matching the TaskPlanet feed bar.
 * Active chip uses the `--accent` border and soft blue translucent tint.
 */
const FeedFilters = ({ value, onChange }) => (
  <Box
    role="tablist"
    aria-label="Filter posts"
    className="no-scrollbar"
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      overflowX: 'auto',
      scrollBehavior: 'smooth',
      py: 0.5,
      WebkitOverflowScrolling: 'touch',
    }}
  >
    {FILTER_OPTIONS.map((option) => {
      const isActive = value === option.value;
      return (
        <ButtonBase
          key={option.value}
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(option.value)}
          sx={{
            flexShrink: 0,
            minHeight: 40,
            px: 2.5,
            py: 1,
            borderRadius: '999px',
            fontSize: '0.875rem',
            fontWeight: isActive ? 600 : 500,
            whiteSpace: 'nowrap',
            border: '1.5px solid',
            borderColor: isActive ? 'var(--accent)' : 'var(--border-strong)',
            backgroundColor: isActive ? 'var(--accent-tint)' : 'var(--bg-surface)',
            color: isActive ? '#3D91FF' : 'var(--text-secondary)',
            transition:
              'border-color var(--transition-fast), background-color var(--transition-fast), color var(--transition-fast), box-shadow var(--transition-fast)',
            boxShadow: isActive ? '0 0 12px rgba(31, 123, 255, 0.22)' : 'none',
            '&:hover': {
              borderColor: isActive ? 'var(--accent)' : '#445487',
              backgroundColor: isActive ? 'rgba(31, 123, 255, 0.2)' : 'var(--bg-raised)',
              color: isActive ? '#63A8FF' : 'var(--text-primary)',
            },
          }}
        >
          {option.label}
        </ButtonBase>
      );
    })}
  </Box>
);

export default FeedFilters;
