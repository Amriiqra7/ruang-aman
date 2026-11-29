'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import { HambergerMenu, LogoutCurve, CloseCircle, ArrowDown2, ArrowRight2 } from 'iconsax-react';
import { useAuth } from '@/context/AuthContext';
import { C } from '@/components/dashboard/PortalUI';
import { withToast } from '@/services/toastAction';
import RuangAmanLogo, { RuangAmanShieldIcon } from '@/components/common/RuangAmanLogo';

const SIDEBAR_WIDTH = 240;
const RAIL_WIDTH = 76;

const FLUSH_ROUTES = new Set(['/admin/dashboard', '/satgas/dashboard']);

// The dashboard's own greeting banner is the page title; a second heading
// above it only repeats the word "Dashboard".
const isDashboard = (pathname) => /^\/(admin|satgas|admin-universitas)\/dashboard\/?$/.test(pathname || '');


const ROLE_LABEL = {
  super_admin: 'Super Admin',
  admin: 'Admin kampus',
  satgas: 'Satgas',
};

// The trail root comes from the account's role, but only once the session has
// been read: rendering the role during SSR and the id-less fallback on the
// client is a hydration mismatch. Until then both sides render nothing.
const BREADCRUMB_ROOT = {
  super_admin: 'Superadmin',
  admin: 'Admin',
  satgas: 'Satgas',
};

const PAGE_TITLE = {
  dashboard: 'Dashboard',
  artikel: 'Artikel edukasi',
  kategori: 'Kategori artikel',
  direktori: 'Direktori bantuan',
  pengguna: 'Pengguna',
  universitas: 'Universitas',
  'pengajuan-universitas': 'Pengajuan universitas',
  satgas: 'Satgas kampus',
  heatmap: 'Area rawan',
  'kategori-insiden': 'Kategori pelaporan',
  'kategori-direktori': 'Kategori direktori',
  'kategori-artikel': 'Kategori artikel',
  lokasi: 'Lokasi kejadian',
  kasus: 'Kasus',
  new: 'Baru',
  edit: 'Ubah',
};

// The trail always starts at the portal's role name, never at a page segment:
// "Admin > Universitas", "Satgas > Kasus", even on a nested detail route.
const labelOf = (part) => PAGE_TITLE[part] || part;

const titleFor = (pathname) => {
  const parts = (pathname || '').split('/').filter(Boolean);
  // A detail segment is an opaque id, so the heading falls back to the section
  // above it; a create/edit verb gets a "<section> baru" heading instead of a
  // bare "Baru".
  const last = parts[parts.length - 1];
  if (PAGE_TITLE[last]) return PAGE_TITLE[last];
  const parent = parts[parts.length - 2];
  if (last === 'new' || last === 'edit') {
    const section = PAGE_TITLE[parent];
    if (section) return last === 'new' ? `${section} baru` : `Ubah ${section.toLowerCase()}`;
  }
  return PAGE_TITLE[parent] || last || 'Ringkasan';
};

// Everything except the portal root gets a trail; on /admin/dashboard the
// single "Admin > Dashboard" line would only repeat the page title.
const isRootPage = (pathname) => {
  const parts = (pathname || '').split('/').filter(Boolean);
  return parts.length <= 2 && parts[parts.length - 1] === 'dashboard';
};

const DETAIL = { new: 'Baru', edit: 'Ubah' };

// A trail entry from one path segment: a known section keeps its label, a
// create/edit verb is spelled out, and anything else is an opaque id → "Detail".
function segmentLabel(part) {
  if (DETAIL[part]) return DETAIL[part];
  return PAGE_TITLE[part] || 'Detail';
}

function Breadcrumb({ pathname, rootLabel }) {
  const parts = (pathname || '').split('/').filter(Boolean);
  const trail = parts.slice(1);

  return (
    <Stack
      direction="row"
      spacing={0.75}
      sx={{ alignItems: 'center', mb: 0.75, flexWrap: 'nowrap', overflow: 'hidden' }}
    >
      <Typography sx={{ fontSize: '0.75rem', color: C.meta, flexShrink: 0 }}>
        {rootLabel}
      </Typography>
      {trail.map((part, i) => {
        const href = `/${parts.slice(0, i + 2).join('/')}`;
        const last = i === trail.length - 1;
        return (
          <Stack key={href} direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0 }}>
            <ArrowRight2 size={11} variant="Linear" color={C.meta} />
            <Box
              component={Link}
              href={href}
              sx={{
                fontSize: '0.75rem',
                fontWeight: last ? 600 : 500,
                color: last ? C.ink : C.meta,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                '&:hover': { color: last ? C.ink : C.plum },
              }}
            >
              {segmentLabel(part)}
            </Box>
          </Stack>
        );
      })}
    </Stack>
  );
}

export default function PortalShell({ nav = [], roleLabel, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  // A collapsed rail expands over the content on hover, like a temporary
  // drawer, so labels are readable without giving up the narrow layout.
  const [railHover, setRailHover] = useState(false);
  const [userMenu, setUserMenu] = useState(null);
  const [mounted, setMounted] = useState(false);
  // Accordion groups open by default; a group is only collapsed by the user.
  const [openGroups, setOpenGroups] = useState(() =>
    (nav.filter((n) => n.children?.length) || []).map((n) => n.label)
  );
  const pageTitle = titleFor(pathname);

  useEffect(() => setMounted(true), []);

  const role = ROLE_LABEL[user?.role] || roleLabel || 'Petugas';
  const name = user?.display_name || user?.username || 'Pengguna';
  const initial = name.charAt(0).toUpperCase();

  const handleLogout = async () => {
    setUserMenu(null);
    await withToast(logout(), { loading: 'Keluar dari sesi…', success: 'Sesi berakhir.' });
    router.replace('/login');
  };

  const renderSidebar = (isCollapsed) => (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: C.surface,
        borderRight: `1px solid ${C.line}`,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          height: 64,
          px: isCollapsed ? 1 : 2.5,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          gap: 1,
          borderBottom: `1px solid ${C.hairline}`,
        }}
      >
        <Box
          component={Link}
          href="/"
          sx={{ display: 'inline-flex', textDecoration: 'none', minWidth: 0 }}
        >
          {isCollapsed ? (
            <RuangAmanShieldIcon width={24} height={26} />
          ) : (
            <RuangAmanLogo size={24} linked={false} />
          )}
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

      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', px: isCollapsed ? 1 : 1.5, py: 2 }}>
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {nav.map((item) => {
            // A parent with `children` renders as a group: the header toggles,
            // the children are the pages. Parents have no own route.
            if (item.children?.length) {
              const ChildIcon = item.icon;
              // A group whose parent has its own route is active on that route
              // too, not only on its children's paths.
              const childActive =
                (item.href && (pathname === item.href || pathname.startsWith(`${item.href}/`))) ||
                item.children.some(
                  (c) => pathname === c.href || pathname.startsWith(`${c.href}/`)
                );
              const open = openGroups.includes(item.label);
              const toggle = () =>
                setOpenGroups((cur) =>
                  cur.includes(item.label)
                    ? cur.filter((l) => l !== item.label)
                    : [...cur, item.label]
                );
              // Groups with their own route (Direktori → Kategori direktori)
              // open by clicking the label; the chevron only toggles.
              const onHeader = () => {
                if (item.href && !isCollapsed) {
                  setMobileOpen(false);
                  router.push(item.href);
                  setOpenGroups((cur) =>
                    cur.includes(item.label) ? cur : [...cur, item.label]
                  );
                  return;
                }
                toggle();
              };

              return (
                <Box key={item.label}>
                  <ListItemButton
                    onClick={onHeader}
                    aria-expanded={open}
                    title={isCollapsed ? item.label : undefined}
                    sx={{
                      borderRadius: '8px',
                      px: isCollapsed ? 0 : 1.5,
                      py: 1,
                      justifyContent: isCollapsed ? 'center' : 'flex-start',
                      color: childActive ? C.plum : C.muted,
                      bgcolor:
                        childActive && item.href && !item.children.some((c) => pathname.startsWith(c.href))
                          ? C.plumSoft
                          : 'transparent',
                      '&:hover': {
                        bgcolor: 'rgba(41, 39, 56, 0.04)',
                        color: childActive ? C.plum : C.ink,
                      },
                    }}
                  >
                    {ChildIcon && (
                      <ListItemIcon
                        sx={{
                          minWidth: isCollapsed ? 0 : 32,
                          justifyContent: 'center',
                          color: 'inherit',
                        }}
                      >
                        <ChildIcon
                          size={isCollapsed ? 22 : 18}
                          variant={childActive ? 'Bulk' : 'Linear'}
                          color="currentColor"
                        />
                      </ListItemIcon>
                    )}
                    {!isCollapsed && (
                      <>
                        <ListItemText
                          primary={item.label}
                          slotProps={{
                            primary: {
                              sx: { fontSize: '0.85rem', fontWeight: childActive ? 600 : 500 },
                            },
                          }}
                        />
                        <Box sx={{ display: 'flex', color: C.meta }}>
                          {/* The chevron is its own button so expanding a group
                              never navigates away from the parent page. */}
                          <Box
                            component="span"
                            role="button"
                            aria-label={open ? 'Tutup submenu' : 'Buka submenu'}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggle();
                            }}
                            sx={{ display: 'inline-flex', p: 0.25, borderRadius: '4px', '&:hover': { bgcolor: 'rgba(41,39,56,0.06)' } }}
                          >
                            {open ? (
                              <ArrowDown2 size={14} variant="Linear" />
                            ) : (
                              <ArrowRight2 size={14} variant="Linear" />
                            )}
                          </Box>
                        </Box>
                      </>
                    )}
                  </ListItemButton>

                  {open &&
                    item.children.map((child) => {
                      const subActive =
                        pathname === child.href || pathname.startsWith(`${child.href}/`);
                      return (
                        <ListItemButton
                          key={child.href}
                          component={Link}
                          href={child.href}
                          onClick={() => setMobileOpen(false)}
                          aria-current={subActive ? 'page' : undefined}
                          sx={{
                            borderRadius: '8px',
                            ml: isCollapsed ? 0 : 1.75,
                            px: isCollapsed ? 0 : 1.5,
                            py: 0.75,
                            justifyContent: isCollapsed ? 'center' : 'flex-start',
                            color: subActive ? C.plum : C.muted,
                            bgcolor: subActive ? C.plumSoft : 'transparent',
                            '&:hover': {
                              bgcolor: subActive
                                ? 'rgba(81, 75, 125, 0.12)'
                                : 'rgba(41, 39, 56, 0.04)',
                              color: subActive ? C.plum : C.ink,
                            },
                          }}
                        >
                          {!isCollapsed && (
                            <ListItemText
                              primary={child.label}
                              slotProps={{
                                primary: {
                                  sx: {
                                    fontSize: '0.8rem',
                                    fontWeight: subActive ? 600 : 500,
                                    pl: 1.25,
                                  },
                                },
                              }}
                            />
                          )}
                        </ListItemButton>
                      );
                    })}
                </Box>
              );
            }

            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;

            return (
              <ListItemButton
                key={item.href}
                component={Link}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                title={isCollapsed ? item.label : undefined}
                sx={{
                  borderRadius: '8px',
                  px: isCollapsed ? 0 : 1.5,
                  py: 1,
                  justifyContent: isCollapsed ? 'center' : 'flex-start',
                  color: active ? C.plum : C.muted,
                  bgcolor: active ? C.plumSoft : 'transparent',
                  '&:hover': {
                    bgcolor: active ? 'rgba(81, 75, 125, 0.12)' : 'rgba(41, 39, 56, 0.04)',
                    color: active ? C.plum : C.ink,
                  },
                }}
              >
                {Icon && (
                  <ListItemIcon
                    sx={{
                      minWidth: isCollapsed ? 0 : 32,
                      justifyContent: 'center',
                      color: 'inherit',
                    }}
                  >
                    <Icon
                      size={isCollapsed ? 22 : 18}
                      variant={active ? 'Bulk' : 'Linear'}
                      color="currentColor"
                    />
                  </ListItemIcon>
                )}
                {!isCollapsed && (
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: { sx: { fontSize: '0.85rem', fontWeight: active ? 600 : 500 } },
                    }}
                  />
                )}
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ borderColor: C.hairline }} />
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: C.canvas, overflowX: 'hidden' }}>
      <Box
        component="aside"
        onMouseEnter={() => collapsed && setRailHover(true)}
        onMouseLeave={() => setRailHover(false)}
        sx={{
          width: collapsed && !railHover ? RAIL_WIDTH : SIDEBAR_WIDTH,
          flexShrink: 0,
          display: { xs: 'none', md: 'block' },
          // Fixed, not sticky: the rail must stay put while the page scrolls.
          position: 'fixed',
          left: 0,
          top: 0,
          height: '100vh',
          zIndex: 130,
          transition: 'width 180ms ease, box-shadow 180ms ease',
          boxShadow: collapsed && railHover ? '0 12px 40px rgba(37, 37, 56, 0.16)' : 'none',
        }}
      >
        {renderSidebar(collapsed && !railHover)}
      </Box>

      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', md: 'none' } }}
        slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH, boxShadow: 'none' } } }}
      >
        {renderSidebar(false)}
      </Drawer>

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          // The rail is fixed, so the column owns its offset instead of relying
          // on flex space.
          ml: { xs: 0, md: `${collapsed ? RAIL_WIDTH : SIDEBAR_WIDTH}px` },
          transition: 'margin-left 180ms ease',
        }}
      >
        <Box
          component="header"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            minHeight: 64,
            px: { xs: 2, sm: 3, md: 4 },
            bgcolor: C.surface,
            borderBottom: `1px solid ${C.line}`,
            // Fixed, not sticky: the header must stay put, and `sticky` only
            // holds while an ancestor happens to stretch to the viewport.
            position: 'fixed',
            top: 0,
            right: 0,
            left: { xs: 0, md: `${collapsed ? RAIL_WIDTH : SIDEBAR_WIDTH}px` },
            boxSizing: 'border-box',
            zIndex: 110,
            transition: 'left 180ms ease',
          }}
        >
          <IconButton
            size="small"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu navigasi"
            sx={{ color: C.ink, ml: -0.5, display: { xs: 'inline-flex', md: 'none' } }}
          >
            <HambergerMenu size={20} variant="Linear" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Buka sidebar' : 'Kecilkan sidebar'}
            aria-expanded={!collapsed}
            sx={{ color: C.ink, ml: -0.5, display: { xs: 'none', md: 'inline-flex' } }}
          >
            <HambergerMenu size={20} variant="Linear" />
          </IconButton>

          <Box sx={{ minWidth: 0, flex: 1 }} />

          <Box
            component="button"
            type="button"
            onClick={(e) => setUserMenu(e.currentTarget)}
            aria-haspopup="menu"
            aria-expanded={Boolean(userMenu)}
            aria-label="Menu akun"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              flexShrink: 0,
              px: 1,
              py: 0.65,
              border: `1px solid ${C.line}`,
              borderRadius: '10px',
              bgcolor: C.surface,
              cursor: 'pointer',
              font: 'inherit',
              '&:hover': { bgcolor: C.subtle },
              '&:focus-visible': { outline: `2px solid ${C.plum}`, outlineOffset: 2 },
            }}
          >
            {/* Rendered only after the session is read on the client, so the
                server never emits a letter the client will change. */}
            <Avatar
              sx={{ width: 28, height: 28, fontSize: '0.75rem', bgcolor: C.plum, color: '#FFF' }}
              suppressHydrationWarning
            >
              {mounted && ready && user ? initial : ''}
            </Avatar>
            {mounted && ready && user && (
              <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left', minWidth: 0 }}>
                <Typography
                  noWrap
                  sx={{ fontSize: '0.8rem', fontWeight: 600, color: C.ink, lineHeight: 1.2 }}
                >
                  {name}
                </Typography>
                <Typography noWrap sx={{ fontSize: '0.7rem', color: C.meta, lineHeight: 1.2 }}>
                  {role}
                </Typography>
              </Box>
            )}
            <ArrowDown2 size={14} variant="Linear" color={C.meta} />
          </Box>

          <Menu
            anchorEl={userMenu}
            open={Boolean(userMenu)}
            onClose={() => setUserMenu(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              paper: {
                sx: {
                  mt: 1,
                  minWidth: 220,
                  borderRadius: '10px',
                  border: `1px solid ${C.line}`,
                  boxShadow: '0 12px 32px rgba(37, 37, 56, 0.12)',
                },
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.25 }}>
              <Typography noWrap sx={{ fontSize: '0.82rem', fontWeight: 600, color: C.ink }}>
                {name}
              </Typography>
              <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta }}>
                {user?.email || (user?.username ? `@${user.username}` : role)}
              </Typography>
            </Box>
            <Divider sx={{ borderColor: C.hairline }} />
            <MenuItem onClick={handleLogout} sx={{ fontSize: '0.84rem', color: C.rust, py: 1.1 }}>
              <ListItemIcon sx={{ minWidth: 30, color: C.rust }}>
                <LogoutCurve size={17} variant="Linear" />
              </ListItemIcon>
              Keluar dari sesi
            </MenuItem>
          </Menu>
        </Box>

        <Box
          component="main"
          sx={{
            flex: 1,
            width: '100%',
            maxWidth: '100%',
            px: { xs: 2, sm: 3, md: 4 },
            // 64px header + the old top padding.
            pt: { xs: 'calc(64px + 20px)', md: 'calc(64px + 28px)' },
            pb: { xs: 2.5, md: 3.5 },
          }}
        >
          {/* The trail sits above the page title and repeats its last step, so
              the heading stays the anchor and the trail only adds location. */}
          {!isRootPage(pathname) && (
            <Breadcrumb
              pathname={pathname}
              rootLabel={
                mounted && ready
                  ? BREADCRUMB_ROOT[user?.role] || roleLabel || 'Portal'
                  : ''
              }
            />
          )}
          <Typography
            component="h1"
            sx={{
              fontFamily: 'var(--font-plus-jakarta), sans-serif',
              fontSize: '1.35rem',
              fontWeight: 700,
              color: C.ink,
              letterSpacing: '-0.02em',
              lineHeight: 1.25,
              mb: 2.5,
              // The dashboard banner carries its own heading.
              display: isDashboard(pathname) ? 'none' : 'block',
            }}
          >
            {pageTitle}
          </Typography>

          {/* Admin pages render inside one content card, except pages that lay
              out their own full-width sections (the dashboard greeting banner). */}
          <Box
            sx={
              FLUSH_ROUTES.has(pathname)
                ? undefined
                : {
                    bgcolor: C.surface,
                    border: `1px solid ${C.line}`,
                    borderRadius: '12px',
                    p: { xs: 2, sm: 2.5, md: 3 },
                  }
            }
          >
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
