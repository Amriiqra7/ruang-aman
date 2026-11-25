'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import { HambergerMenu, LogoutCurve, CloseCircle } from 'iconsax-react';
import { useAuth } from '@/context/AuthContext';
import { C } from '@/components/dashboard/PortalUI';
import { withToast } from '@/services/toastAction';

const SIDEBAR_WIDTH = 240;

const ROLE_LABEL = {
  super_admin: 'Admin',
  satgas: 'Satgas',
};

export default function PortalShell({ nav = [], roleLabel, title, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = ROLE_LABEL[user?.role] || roleLabel || 'Petugas';
  const name = user?.display_name || user?.username || 'Pengguna';

  const handleLogout = async () => {
    await withToast(logout(), { loading: 'Keluar dari sesi…', success: 'Sesi berakhir.' });
    router.replace('/login');
  };

  const sidebarContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: C.surface,
        borderRight: `1px solid ${C.line}`,
      }}
    >
      <Box
        sx={{
          height: 56,
          px: 2.5,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          borderBottom: `1px solid ${C.hairline}`,
        }}
      >
        <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: C.ink, letterSpacing: '-0.02em' }}>
          Ruang Aman
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box
            component="span"
            sx={{
              fontSize: '0.68rem',
              fontWeight: 600,
              color: C.plum,
              bgcolor: C.plumSoft,
              px: 1,
              py: 0.25,
              borderRadius: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {role}
          </Box>
          <IconButton
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
            size="small"
            sx={{ color: C.meta, display: { xs: 'inline-flex', md: 'none' } }}
          >
            <CloseCircle size={18} variant="Linear" />
          </IconButton>
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {nav.map((item) => {
            const active =
              pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;

            return (
              <ListItemButton
                key={item.href}
                component={Link}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                sx={{
                  borderRadius: '6px',
                  px: 1.5,
                  py: 0.9,
                  color: active ? C.plum : C.muted,
                  bgcolor: active ? C.plumSoft : 'transparent',
                  '&:hover': {
                    bgcolor: active ? 'rgba(81, 75, 125, 0.12)' : 'rgba(41, 39, 56, 0.04)',
                    color: active ? C.plum : C.ink,
                  },
                }}
              >
                {Icon && (
                  <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>
                    <Icon size={18} variant={active ? 'Bulk' : 'Linear'} color="currentColor" />
                  </ListItemIcon>
                )}
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: { sx: { fontSize: '0.85rem', fontWeight: active ? 600 : 500 } },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ borderColor: C.hairline }} />

      <Box sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Avatar
          sx={{
            width: 32,
            height: 32,
            fontSize: '0.8rem',
            fontWeight: 600,
            bgcolor: C.plum,
            color: '#FFFFFF',
          }}
        >
          {name.charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: '0.82rem', fontWeight: 600, color: C.ink }}>
            {name}
          </Typography>
          <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta }}>
            {user?.email || (user?.username ? `@${user.username}` : '')}
          </Typography>
        </Box>
        <Tooltip title="Keluar dari sesi">
          <IconButton
            size="small"
            onClick={handleLogout}
            aria-label="Keluar dari sesi"
            sx={{ color: C.meta, '&:hover': { color: C.rust } }}
          >
            <LogoutCurve size={18} variant="Linear" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: C.canvas }}>
      <Box
        component="aside"
        sx={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          display: { xs: 'none', md: 'block' },
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 100,
        }}
      >
        {sidebarContent}
      </Box>

      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', md: 'none' } }}
        slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH, boxShadow: 'none' } } }}
      >
        {sidebarContent}
      </Drawer>

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box
          component="header"
          sx={{
            display: { xs: 'flex', md: 'none' },
            height: 52,
            px: 2,
            alignItems: 'center',
            gap: 1.5,
            bgcolor: C.surface,
            borderBottom: `1px solid ${C.line}`,
            position: 'sticky',
            top: 0,
            zIndex: 90,
          }}
        >
          <IconButton
            size="small"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu navigasi"
            sx={{ color: C.ink, ml: -0.5 }}
          >
            <HambergerMenu size={20} variant="Linear" />
          </IconButton>
          <Typography noWrap sx={{ fontSize: '0.9rem', fontWeight: 600, color: C.ink }}>
            Ruang Aman · {role}
          </Typography>
        </Box>

        <Box
          component="main"
          sx={{
            flex: 1,
            width: '100%',
            maxWidth: '100%',
            px: { xs: 2, sm: 3, md: 4 },
            py: { xs: 2.5, md: 3.5 },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}