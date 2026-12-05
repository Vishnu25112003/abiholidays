import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import HikingOutlinedIcon from '@mui/icons-material/HikingOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PermContactCalendarOutlinedIcon from '@mui/icons-material/PermContactCalendarOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { enquiries } from '@/api/admin';
import BrandLogo from '@/components/layout/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { brand } from '@/theme/theme';

const DRAWER_WIDTH = 252;

type NavItem = { to: string; label: string; icon: ReactNode; end?: boolean; badge?: number };

export default function AdminLayout() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const newCount = useQuery({
    queryKey: ['admin', 'enquiries', 'new-count'],
    queryFn: enquiries.newCount,
    refetchInterval: 60_000,
  });

  const groups: { title?: string; items: NavItem[] }[] = [
    {
      items: [
        { to: '/admin', label: 'Dashboard', icon: <DashboardOutlinedIcon />, end: true },
        {
          to: '/admin/enquiries',
          label: 'Enquiries',
          icon: <ForumOutlinedIcon />,
          badge: newCount.data ?? 0,
        },
      ],
    },
    {
      title: 'Products',
      items: [
        { to: '/admin/packages', label: 'Packages', icon: <TravelExploreIcon /> },
        { to: '/admin/tours', label: 'Tours', icon: <HikingOutlinedIcon /> },
        { to: '/admin/vehicles', label: 'Vehicles', icon: <DirectionsCarOutlinedIcon /> },
        { to: '/admin/destinations', label: 'Destinations', icon: <PlaceOutlinedIcon /> },
      ],
    },
    {
      title: 'Website',
      items: [
        { to: '/admin/content', label: 'Homepage content', icon: <ArticleOutlinedIcon /> },
        { to: '/admin/contact', label: 'Contact & social', icon: <PermContactCalendarOutlinedIcon /> },
        { to: '/admin/currency', label: 'Currency', icon: <CurrencyExchangeIcon /> },
        { to: '/admin/settings', label: 'Site settings', icon: <SettingsOutlinedIcon /> },
      ],
    },
  ];

  const drawer = (
    <Box sx={{ height: 1, display: 'flex', flexDirection: 'column', bgcolor: brand.navy, color: '#fff' }}>
      <Box sx={{ px: 2, pt: 2, pb: 1 }}>
        <Box
          sx={{
            bgcolor: brand.offWhite,
            borderRadius: 1,
            py: 0.5,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <BrandLogo to="/admin" height={44} />
        </Box>
        <Typography
          sx={{
            mt: 1,
            fontSize: 11,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: brand.goldLight,
            textAlign: 'center',
          }}
        >
          Admin panel
        </Typography>
      </Box>
      <Box
        component="nav"
        aria-label="Admin"
        sx={{
          flex: 1,
          overflowY: 'auto',
          pb: 1,
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255,255,255,0.25) transparent',
        }}
      >
        {groups.map((g, gi) => (
          <List
            key={gi}
            dense
            subheader={
              g.title ? (
                <ListSubheader
                  disableSticky
                  sx={{
                    bgcolor: 'transparent',
                    color: 'rgba(255,255,255,0.55)',
                    fontSize: 11,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    lineHeight: '32px',
                  }}
                >
                  {g.title}
                </ListSubheader>
              ) : undefined
            }
          >
            {g.items.map((item) => (
              <ListItemButton
                key={item.to}
                component={NavLink}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                sx={{
                  mx: 1.5,
                  my: 0.125,
                  py: 0.75,
                  borderRadius: 1,
                  color: 'rgba(255,255,255,0.82)',
                  transition: 'background-color 150ms ease-out, color 150ms ease-out',
                  '& .MuiListItemIcon-root': { color: 'rgba(255,255,255,0.7)', minWidth: 36 },
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                  '&.active': { bgcolor: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: 700 },
                  '&.active .MuiListItemIcon-root': { color: brand.gold },
                  '&.Mui-focusVisible': { outline: `2px solid ${brand.gold}`, outlineOffset: -2 },
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{ primary: { sx: { fontSize: 14, fontWeight: 'inherit' } } }}
                />
                {item.badge ? (
                  <Badge
                    badgeContent={item.badge}
                    max={99}
                    sx={{
                      mr: 1,
                      '& .MuiBadge-badge': { bgcolor: brand.gold, color: brand.navyDark, fontWeight: 800 },
                    }}
                  />
                ) : null}
              </ListItemButton>
            ))}
          </List>
        ))}
      </Box>
      <Box sx={{ px: 2, py: 1, borderTop: '1px solid rgba(255,255,255,0.12)' }}>
        <ListItemButton
          component="a"
          href="/"
          target="_blank"
          rel="noopener"
          sx={{
            borderRadius: 1,
            color: 'rgba(255,255,255,0.82)',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
          }}
        >
          <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
            <OpenInNewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="View website" slotProps={{ primary: { sx: { fontSize: 14 } } }} />
        </ListItemButton>
      </Box>
    </Box>
  );

  const currentLabel =
    groups
      .flatMap((g) => g.items)
      .find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)))?.label ??
    'Admin';

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F4F5F7' }}>
      <Box component="aside" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isDesktop ? 'permanent' : 'temporary'}
          open={isDesktop || mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 0 } }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AppBar
          position="sticky"
          elevation={0}
          color="inherit"
          sx={{ bgcolor: '#fff', borderBottom: 1, borderColor: 'divider' }}
        >
          <Toolbar sx={{ gap: 1, minHeight: { xs: 56 } }}>
            {!isDesktop && (
              <IconButton edge="start" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                <MenuIcon />
              </IconButton>
            )}
            <Typography sx={{ flex: 1, fontWeight: 600, fontSize: 15, color: 'text.secondary' }}>
              {currentLabel}
            </Typography>
            <IconButton
              onClick={(e) => setMenuAnchor(e.currentTarget)}
              aria-label="Account menu"
              sx={{ p: 0.5 }}
            >
              <Avatar sx={{ width: 34, height: 34, bgcolor: brand.teal, fontSize: 15, fontWeight: 700 }}>
                {admin?.name?.[0]?.toUpperCase() ?? 'A'}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={() => setMenuAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <Box sx={{ px: 2, py: 1 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{admin?.name}</Typography>
                <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                  {admin?.email}
                </Typography>
              </Box>
              <MenuItem
                onClick={() => {
                  setMenuAnchor(null);
                  navigate('/admin/profile');
                }}
              >
                <ListItemIcon>
                  <AccountCircleOutlinedIcon fontSize="small" />
                </ListItemIcon>
                Profile & password
              </MenuItem>
              <MenuItem
                onClick={async () => {
                  setMenuAnchor(null);
                  await logout();
                  navigate('/admin/login', { replace: true });
                }}
              >
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                Log out
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Box
          component="main"
          sx={{ flex: 1, p: { xs: 2, sm: 3, lg: 4 }, maxWidth: 1400, width: 1, mx: 'auto' }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
