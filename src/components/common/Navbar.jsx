"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Container from "@mui/material/Container";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Drawer from "@mui/material/Drawer";
import Chip from "@mui/material/Chip";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import {
  LogoutCurve,
  ArrowDown2,
  SearchStatus,
  NoteAdd,
  DocumentText,
} from "iconsax-react";
import RuangAmanLogo from "./RuangAmanLogo";
import { useAuth } from "@/context/AuthContext";

export const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/direktori", label: "Layanan Bantuan", requiresAuth: true },
  { href: "/edukasi", label: "Edukasi" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const { user, ready, logout } = useAuth();
  // Staff roles work inside their portal; reporting and tracking are not theirs.
  const isStaff = ["satgas", "admin", "super_admin"].includes(user?.role);
  // Links flagged requiresAuth stay out of the bar until the session is read.
  const links = NAV_LINKS.filter((l) => !l.requiresAuth || (ready && user));

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    router.push("/login");
  };

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.94)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid #E7E3EB",
        zIndex: 1100,
      }}
    >
      <Container maxWidth="lg" sx={{ px: { xs: 2, md: 3 } }}>
        <Toolbar
          disableGutters
          sx={{
            height: 84,
            minHeight: 84,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Brand Logo */}
          <RuangAmanLogo />

          {/* Center Links (Figma: width 361px, gap 28px, font 13px Inter 600) */}
          <Stack
            direction="row"
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              gap: "28px",
            }}
          >
            {links.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : !link.href.includes("#") && pathname.startsWith(link.href);

              return (
                <Box
                  key={link.href}
                  component={Link}
                  href={link.href}
                  sx={{
                    position: "relative",
                    textDecoration: "none",
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: 'var(--font-inter), "Inter", sans-serif',
                    color: active ? "#514B7D" : "#57586A",
                    transition: "color 150ms cubic-bezier(0.23, 1, 0.32, 1)",
                    display: "inline-flex",
                    flexDirection: "column",
                    alignItems: "center",
                    py: 1,
                    "&:hover": {
                      color: "#514B7D",
                    },
                  }}
                >
                  {link.label}
                  {active && (
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 2,
                        borderRadius: "2px",
                        bgcolor: "#514B7D",
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Stack>

          {/* Action Buttons */}
          <Stack
            direction="row"
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              gap: "9px",
            }}
          >
            {user ? (
              // One account dropdown keeps the bar calm: identity first, then
              // the portal link and logout, instead of three separate buttons.
              <>
                <Button
                  onClick={(e) => setMenuAnchor(e.currentTarget)}
                  endIcon={<ArrowDown2 size={14} variant="Linear" />}
                  aria-haspopup="true"
                  aria-expanded={Boolean(menuAnchor)}
                  className="ra-pressable"
                  sx={{
                    height: 40,
                    pl: 0.75,
                    pr: 1.5,
                    borderRadius: "11px",
                    bgcolor: "#F0EDF5",
                    color: "#514B7D",
                    fontSize: 13,
                    fontWeight: 700,
                    fontFamily: 'var(--font-inter), "Inter", sans-serif',
                    textTransform: "none",
                    "&:hover": { bgcolor: "#E7E2F0" },
                  }}
                >
                  <Avatar
                    sx={{
                      width: 26,
                      height: 26,
                      fontSize: 12,
                      bgcolor: "#514B7D",
                      mr: 1,
                    }}
                  >
                    {(user.display_name ||
                      user.username ||
                      "U")[0].toUpperCase()}
                  </Avatar>
                  <Box
                    component="span"
                    sx={{
                      maxWidth: 140,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {user.display_name || user.username}
                  </Box>
                </Button>
                <Menu
                  anchorEl={menuAnchor}
                  open={Boolean(menuAnchor)}
                  onClose={() => setMenuAnchor(null)}
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  transformOrigin={{ vertical: "top", horizontal: "right" }}
                  slotProps={{
                    paper: {
                      sx: {
                        mt: 1,
                        minWidth: 240,
                        borderRadius: "12px",
                        border: "1px solid #E7E3EB",
                        boxShadow: "0 12px 32px rgba(37, 37, 56, 0.12)",
                      },
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1.4 }}>
                    <Typography
                      noWrap
                      sx={{ fontSize: 13.5, fontWeight: 700, color: "#252538" }}
                    >
                      {user.display_name || user.username}
                    </Typography>
                    <Typography
                      noWrap
                      sx={{ fontSize: 11.5, color: "#85818C" }}
                    >
                      {user.email || (user.username ? `@${user.username}` : "")}
                    </Typography>
                  </Box>
                  <Divider sx={{ borderColor: "#E7E3EB" }} />
                  <MenuItem
                    component={Link}
                    href={
                      user.role === "super_admin"
                        ? "/admin/dashboard"
                        : user.role === "admin"
                          ? "/admin-universitas/satgas"
                          : user.role === "satgas"
                            ? "/satgas/dashboard"
                            : "/riwayat"
                    }
                    onClick={() => setMenuAnchor(null)}
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#252538",
                      py: 1.1,
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 30, color: "#514B7D" }}>
                      <DocumentText size={16} variant="Linear" />
                    </ListItemIcon>
                    {user.role === "super_admin"
                      ? "Admin"
                      : user.role === "admin"
                        ? "Kampus"
                        : user.role === "satgas"
                          ? "Satgas"
                          : "Riwayat Laporan"}
                  </MenuItem>
                  {!isStaff && (
                    <>
                      <MenuItem
                        component={Link}
                        href="/lacak"
                        onClick={() => setMenuAnchor(null)}
                        sx={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#252538",
                          py: 1.1,
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 30, color: "#514B7D" }}>
                          <SearchStatus size={16} variant="Linear" />
                        </ListItemIcon>
                        Lacak laporan
                      </MenuItem>
                      <MenuItem
                        component={Link}
                        href="/lapor"
                        onClick={() => setMenuAnchor(null)}
                        sx={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#252538",
                          py: 1.1,
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 30, color: "#514B7D" }}>
                          <NoteAdd size={16} variant="Linear" />
                        </ListItemIcon>
                        Mulai melapor
                      </MenuItem>
                    </>
                  )}
                  <MenuItem
                    onClick={handleLogout}
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#C84B31",
                      py: 1.1,
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 30, color: "#C84B31" }}>
                      <LogoutCurve size={16} variant="Linear" />
                    </ListItemIcon>
                    Keluar dari akun
                  </MenuItem>
                </Menu>
              </>
            ) : (
              // Guest: "Mulai Melapor" is the outline dropdown; the solid
              // button is for signing in.
              <>
                <Button
                  onClick={(e) => setMenuAnchor(e.currentTarget)}
                  endIcon={<ArrowDown2 size={14} variant="Linear" />}
                  aria-haspopup="true"
                  aria-expanded={Boolean(menuAnchor)}
                  className="ra-pressable"
                  sx={{
                    height: 40,
                    px: 2,
                    borderRadius: "11px",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #DCD8E5",
                    color: "#514B7D",
                    fontSize: 13,
                    fontWeight: 650,
                    fontFamily: 'var(--font-inter), "Inter", sans-serif',
                    textTransform: "none",
                    whiteSpace: "nowrap",
                    boxShadow: "none",
                    "&:hover": {
                      bgcolor: "#F7F4FB",
                      borderColor: "#514B7D",
                      boxShadow: "none",
                    },
                  }}
                >
                  Mulai Melapor
                </Button>
                <Menu
                  anchorEl={menuAnchor}
                  open={Boolean(menuAnchor)}
                  onClose={() => setMenuAnchor(null)}
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  transformOrigin={{ vertical: "top", horizontal: "right" }}
                  slotProps={{
                    paper: {
                      sx: {
                        mt: 1,
                        minWidth: 224,
                        borderRadius: "12px",
                        border: "1px solid #E7E3EB",
                        boxShadow: "0 12px 32px rgba(37, 37, 56, 0.12)",
                      },
                    },
                  }}
                >
                  <MenuItem
                    component={Link}
                    href="/lapor"
                    onClick={() => setMenuAnchor(null)}
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#252538",
                      py: 1.1,
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 30, color: "#514B7D" }}>
                      <NoteAdd size={17} variant="Linear" />
                    </ListItemIcon>
                    Laporan anonim
                  </MenuItem>
                  <MenuItem
                    component={Link}
                    href="/lacak"
                    onClick={() => setMenuAnchor(null)}
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#252538",
                      py: 1.1,
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 30, color: "#514B7D" }}>
                      <SearchStatus size={17} variant="Linear" />
                    </ListItemIcon>
                    Lacak laporan
                  </MenuItem>
                </Menu>
              </>
            )}

            {!user && (
              <Button
                component={Link}
                href="/login"
                variant="contained"
                className="ra-pressable"
                sx={{
                  height: 40,
                  px: 2.25,
                  borderRadius: "11px",
                  bgcolor: "#514B7D",
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 650,
                  fontFamily: 'var(--font-inter), "Inter", sans-serif',
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  boxShadow: "0 4px 12px rgba(81, 75, 125, 0.18)",
                  "&:hover": {
                    bgcolor: "#3F3A64",
                    boxShadow: "0 6px 16px rgba(81, 75, 125, 0.24)",
                  },
                }}
              >
                Masuk
              </Button>
            )}
          </Stack>

          {/* Mobile hamburger menu toggle */}
          <IconButton
            onClick={() => setOpen(true)}
            sx={{ ml: "auto", display: { md: "none" }, color: "#252538" }}
            aria-label="Buka menu navigasi"
          >
            <Box
              component="svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M4 6H20M4 12H20M4 18H20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </Box>
          </IconButton>
        </Toolbar>
      </Container>

      {/* Mobile Drawer */}
      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <Box sx={{ width: 280, p: 3 }}>
          <Stack
            direction="row"
            sx={{
              mb: 3,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <RuangAmanLogo />
            <IconButton onClick={() => setOpen(false)} aria-label="Tutup menu">
              <Box
                component="svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M6 18L18 6M6 6L18 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </Box>
            </IconButton>
          </Stack>

          <Stack spacing={1.5}>
            {links.map((link) => (
              <Button
                key={link.href}
                component={Link}
                href={link.href}
                onClick={() => setOpen(false)}
                sx={{
                  justifyContent: "flex-start",
                  color: "#252538",
                  fontSize: 14,
                  fontWeight: 600,
                  textTransform: "none",
                }}
              >
                {link.label}
              </Button>
            ))}

            {user ? (
              <Box
                sx={{
                  p: 1.75,
                  mb: 1.5,
                  borderRadius: "12px",
                  bgcolor: "#FBF8FD",
                  border: "1px solid #E7E3EB",
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.25}
                  sx={{ alignItems: "center", mb: 1.5 }}
                >
                  <Avatar
                    sx={{
                      width: 34,
                      height: 34,
                      bgcolor:
                        user.role === "super_admin" ? "#514B7D" : "#305F4E",
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {(user.display_name ||
                      user.username ||
                      "U")[0].toUpperCase()}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      sx={{ fontSize: 13, fontWeight: 700, color: "#252538" }}
                      noWrap
                    >
                      {user.display_name || user.username}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: "#626477" }} noWrap>
                      {user.role === "super_admin"
                        ? "Super Administrator"
                        : user.role === "admin"
                          ? "Admin Kampus"
                          : user.role === "satgas"
                            ? "Satgas Kampus"
                            : "Pelapor Terdaftar"}
                    </Typography>
                  </Box>
                </Stack>

                <Button
                  component={Link}
                  href={
                    user.role === "super_admin"
                      ? "/admin/dashboard"
                      : user.role === "admin"
                        ? "/admin-universitas/satgas"
                        : user.role === "satgas"
                          ? "/satgas/dashboard"
                          : "/riwayat"
                  }
                  onClick={() => setOpen(false)}
                  fullWidth
                  variant="outlined"
                  sx={{
                    borderRadius: "8px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    borderColor: "#514B7D",
                    color: "#514B7D",
                    textTransform: "none",
                    mb: 1,
                  }}
                >
                  {user.role === "super_admin"
                    ? "Buka Admin"
                    : user.role === "admin"
                      ? "Buka Kampus"
                      : user.role === "satgas"
                        ? "Buka Satgas"
                        : "Lihat Riwayat Laporan"}
                </Button>

                <Button
                  onClick={handleLogout}
                  fullWidth
                  startIcon={<LogoutCurve size={15} variant="Linear" />}
                  sx={{
                    borderRadius: "8px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: "#C84B31",
                    bgcolor: "#FFF5F2",
                    textTransform: "none",
                    border: "1px solid rgba(200, 75, 49, 0.15)",
                    "&:hover": { bgcolor: "#FDEAE4" },
                  }}
                >
                  Keluar dari Akun
                </Button>
              </Box>
            ) : (
              <Button
                component={Link}
                href="/login"
                onClick={() => setOpen(false)}
                sx={{
                  justifyContent: "flex-start",
                  color: "#514B7D",
                  fontSize: 14,
                  fontWeight: 700,
                  textTransform: "none",
                }}
              >
                Masuk ke Akun
              </Button>
            )}

            <Box
              sx={{ pt: 1, display: "flex", flexDirection: "column", gap: 1.5 }}
            >
              <Button
                component={Link}
                href="/lacak"
                onClick={() => setOpen(false)}
                sx={{
                  height: 40,
                  borderRadius: "11px",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #DCD8E5",
                  color: "#514B7D",
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: "none",
                }}
              >
                Lacak Laporan
              </Button>
              <Button
                component={Link}
                href="/lapor"
                onClick={() => setOpen(false)}
                variant="contained"
                sx={{
                  height: 40,
                  borderRadius: "11px",
                  bgcolor: "#514B7D",
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: "none",
                }}
              >
                Mulai Melapor
              </Button>
            </Box>
          </Stack>
        </Box>
      </Drawer>
    </AppBar>
  );
}
