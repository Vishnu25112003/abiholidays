import SearchIcon from '@mui/icons-material/Search';
import { Box, Button, Container, MenuItem, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Destination } from '@/types';
import { durationOptions } from '@/utils/packageFilters';

/** Finds packages by destination and trip length. Overlaps the bottom of the hero. */
export default function SearchBar({ destinations }: { destinations: Destination[] }) {
  const navigate = useNavigate();
  const [destination, setDestination] = useState('');
  const [length, setLength] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set('destination', destination);
    if (length) params.set('length', length);
    navigate(`/packages${params.size ? `?${params}` : ''}`);
  };

  return (
    <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2, mt: { xs: -3, md: -5 } }}>
      <Box
        component="form"
        role="search"
        aria-label="Find a holiday package"
        onSubmit={submit}
        sx={{
          bgcolor: '#fff',
          p: { xs: 2, md: 2.5 },
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr', md: '1.3fr 1fr auto' },
          alignItems: 'center',
          boxShadow: '0 22px 44px -26px rgba(19,40,64,0.55)',
        }}
      >
        <TextField
          select
          label="Where to?"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        >
          <MenuItem value="">All destinations</MenuItem>
          {destinations.map((d) => (
            <MenuItem key={d.id} value={d.name}>
              {d.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField select label="Trip length" value={length} onChange={(e) => setLength(e.target.value)}>
          {durationOptions.map((o) => (
            <MenuItem key={o.value} value={o.value}>
              {o.label}
            </MenuItem>
          ))}
        </TextField>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          size="large"
          startIcon={<SearchIcon />}
          sx={{ height: 56, px: 4, gridColumn: { sm: '1 / -1', md: 'auto' } }}
        >
          Find packages
        </Button>
      </Box>
    </Container>
  );
}
