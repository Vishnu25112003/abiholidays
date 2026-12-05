import { Box, Container, Typography } from '@mui/material';
import CurrencyConverter from '@/components/currency/CurrencyConverter';
import { useCurrency } from '@/context/CurrencyContext';
import { brand } from '@/theme/theme';

export default function ConverterSection({ heading }: { heading: { title: string; intro: string } }) {
  const { converterEnabled, currencies } = useCurrency();
  if (!converterEnabled || currencies.length < 2) return null;
  return (
    <Box
      component="section"
      id="currency"
      aria-labelledby="currency-title"
      sx={{ bgcolor: brand.navy, color: '#fff' }}
    >
      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 7, md: 10 },
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1.2fr' },
          gap: { xs: 4, md: 8 },
          alignItems: 'center',
        }}
      >
        <Box>
          <Typography
            id="currency-title"
            variant="h2"
            sx={{ fontSize: { xs: 30, md: 42 }, textWrap: 'balance' }}
          >
            {heading.title}
          </Typography>
          <Typography sx={{ mt: 2, color: 'rgba(255,255,255,0.78)', fontSize: 16.5, maxWidth: '46ch' }}>
            {heading.intro}
          </Typography>
        </Box>
        <Box
          sx={{
            bgcolor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.14)',
            p: { xs: 2.5, md: 4 },
          }}
        >
          <CurrencyConverter tone="dark" />
        </Box>
      </Container>
    </Box>
  );
}
