import AddIcon from '@mui/icons-material/Add';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Paper,
  Skeleton,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { dashboard } from '@/api/admin';
import { errorMessage } from '@/api/client';
import PageHeader from '@/components/admin/PageHeader';
import Panel from '@/components/admin/Panel';
import StatusChip from '@/components/admin/StatusChip';
import { useAuth } from '@/context/AuthContext';
import { brand } from '@/theme/theme';
import { serviceLabels, timeAgo } from '@/utils/format';
import ResponsiveTable from '@/components/admin/ResponsiveTable';

export default function DashboardPage() {
  const { admin } = useAuth();
  const navigate = useNavigate();
  const q = useQuery({ queryKey: ['admin', 'dashboard'], queryFn: dashboard });

  const counts = q.data?.counts;
  const tiles = [
    {
      label: 'New enquiries',
      value: counts?.newEnquiries,
      to: '/admin/enquiries?status=NEW',
      highlight: true,
    },
    {
      label: 'Packages live',
      value: counts && `${counts.activePackages} / ${counts.packages}`,
      to: '/admin/packages',
    },
    { label: 'Tours', value: counts?.tours, to: '/admin/tours' },
    { label: 'Vehicles', value: counts?.vehicles, to: '/admin/vehicles' },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome back${admin?.name ? `, ${admin.name}` : ''}`}
        description="New enquiries and a quick view of what is live on the website."
        actions={
          <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/admin/packages/new">
            New package
          </Button>
        }
      />

      {q.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage(q.error)}
        </Alert>
      )}

      <Box
        sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', lg: 'repeat(4, 1fr)' }, mb: 3 }}
      >
        {tiles.map((t) => (
          <Paper
            key={t.label}
            variant="outlined"
            sx={{ borderColor: t.highlight && counts?.newEnquiries ? brand.gold : 'divider' }}
          >
            <ButtonBase
              component={RouterLink}
              to={t.to}
              sx={{
                display: 'block',
                width: 1,
                textAlign: 'left',
                p: 2,
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Typography color="text.secondary" sx={{ fontSize: 13, fontWeight: 600 }}>
                {t.label}
              </Typography>
              <Typography sx={{ fontSize: 28, fontWeight: 700, mt: 0.5, fontVariantNumeric: 'tabular-nums' }}>
                {q.isLoading ? <Skeleton width={48} /> : (t.value ?? 0)}
              </Typography>
            </ButtonBase>
          </Paper>
        ))}
      </Box>

      <Panel
        title="Latest enquiries"
        noPadding
        action={
          <Button size="small" endIcon={<ChevronRightIcon />} component={RouterLink} to="/admin/enquiries">
            All enquiries
          </Button>
        }
      >
        {q.isLoading ? (
          <Box sx={{ p: 2 }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={40} />
            ))}
          </Box>
        ) : q.data?.latestEnquiries.length ? (
          <Box sx={{ overflowX: 'auto' }}>
            <ResponsiveTable size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Interested in</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Received</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {q.data.latestEnquiries.map((e) => (
                  <TableRow
                    key={e.id}
                    hover
                    onClick={() => navigate(`/admin/enquiries?open=${e.id}`)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell sx={{ fontWeight: 600 }}>{e.fullName}</TableCell>
                    <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{e.phone}</TableCell>
                    <TableCell>{e.itemTitle ?? e.destination ?? serviceLabels[e.serviceType]}</TableCell>
                    <TableCell>
                      <StatusChip status={e.status} />
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                      {timeAgo(e.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </ResponsiveTable>
          </Box>
        ) : (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography sx={{ fontWeight: 600 }}>No enquiries yet</Typography>
            <Typography color="text.secondary" sx={{ fontSize: 14 }}>
              When visitors send the booking form or enquire about a package, tour or vehicle, it appears
              here.
            </Typography>
          </Box>
        )}
      </Panel>
    </>
  );
}
