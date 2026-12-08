import { Box, Button, Container, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { brand } from '@/theme/theme';

export default function NotFoundPage() {
  useDocumentMeta('Page not found | ABI Holidays');
  return (
    <Container
      maxWidth="sm"
      sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center', textAlign: 'center', py: 10 }}
    >
      <Box>
        <Typography
          aria-hidden
          sx={{
            fontWeight: 800,
            fontSize: { xs: 96, md: 140 },
            lineHeight: 1,
            color: 'transparent',
            WebkitTextStroke: `2px ${brand.navy}`,
          }}
        >
          404
        </Typography>
        <Typography variant="h1" sx={{ fontSize: { xs: 26, md: 34 }, color: brand.navy, mt: 2 }}>
          This page took a wrong turn
        </Typography>
        <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>
          The link may be old or the trip may no longer be listed. Our current holidays are one click away.
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap', mt: 4 }}>
          <Button component={RouterLink} to="/destinations" variant="contained" color="secondary">
            Browse destinations
          </Button>
          <Button component={RouterLink} to="/">
            Back to home
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
