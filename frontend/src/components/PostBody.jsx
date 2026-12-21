import { Fragment } from 'react';
import { Box, Typography } from '@mui/material';

// Matches #hashtags while avoiding trailing punctuation.
const HASHTAG_SPLIT_REGEX = /(#[a-zA-Z0-9_]+)/g;
const HASHTAG_TEST_REGEX = /^#[a-zA-Z0-9_]+$/;

/**
 * Renders post text preserving line breaks, wrapping very long unbroken strings,
 * and highlighting #hashtags in the primary accent blue.
 */
const PostBody = ({ text }) => {
  if (!text) return null;

  const lines = text.split('\n');

  return (
    <Typography
      variant="body1"
      component="div"
      sx={{
        color: 'var(--text-primary)',
        fontSize: { xs: '0.9375rem', sm: '1rem' },
        lineHeight: 1.6,
        overflowWrap: 'anywhere',
        wordBreak: 'break-word',
      }}
    >
      {lines.map((line, lineIdx) => (
        <Fragment key={lineIdx}>
          {line.split(HASHTAG_SPLIT_REGEX).map((part, partIdx) =>
            HASHTAG_TEST_REGEX.test(part) ? (
              <Box
                component="span"
                key={partIdx}
                sx={{ color: 'var(--accent)', fontWeight: 500 }}
              >
                {part}
              </Box>
            ) : (
              <Fragment key={partIdx}>{part}</Fragment>
            )
          )}
          {lineIdx < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </Typography>
  );
};

export default PostBody;
