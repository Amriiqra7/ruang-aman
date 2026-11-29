"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Divider from "@mui/material/Divider";
import Skeleton from "@mui/material/Skeleton";
import Tooltip from "@mui/material/Tooltip";
import { ArrowLeft, Eye, EyeSlash, Key, User } from "iconsax-react";
import { useAuth } from "@/context/AuthContext";
import { withToast } from "@/services/toastAction";
import RuangAmanLogo from "@/components/common/RuangAmanLogo";
import ArrowIcon from "@/components/common/ArrowIcon";

const HOME_BY_ROLE = {
  satgas: "/satgas/dashboard",
  admin: "/admin-universitas/satgas",
  super_admin: "/admin/dashboard",
  pelapor: "/riwayat",
  saksi: "/riwayat",
};

const quietLink = {
  color: "#626477",
  fontSize: 12.5,
  fontWeight: 600,
  textDecoration: "none",
  borderBottom: "1px solid transparent",
  transition: "color 0.15s ease, border-color 0.15s ease",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ minHeight: "80vh", display: "grid", placeItems: "center" }}>
          <Skeleton
            variant="rounded"
            width={480}
            height={460}
            sx={{ borderRadius: "20px" }}
          />
        </Box>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isExpired = searchParams?.get("expired") === "true";
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.username.trim()) {
      setError("Masukkan nama pengguna atau email.");
      return;
    }
    if (!form.password) {
      setError("Masukkan kata sandi.");
      return;
    }
    setBusy(true);
    const {
      ok,
      result,
      error: err,
    } = await withToast(login(form), {
      loading: "Memverifikasi akun…",
      success: "Berhasil masuk. Mengalihkan…",
    });
    setBusy(false);
    if (ok) {
      router.push(HOME_BY_ROLE[result?.role] || "/riwayat");
      return;
    }
    // 403 now covers both a deactivated account and an unconfirmed email, so the
    // server's own sentence is shown when it has one.
    setError(
      err?.status === 403
        ? err?.message ||
            "Akun ini belum bisa dipakai. Cek email verifikasi atau hubungi pengelola kampus."
        : err?.status === 401
          ? "Nama pengguna atau kata sandi tidak cocok."
          : err?.message || "Terjadi kesalahan saat masuk. Silakan coba lagi.",
    );
  };

  return (
    <Box
      sx={{
        py: { xs: 5, md: 8 },
        bgcolor: "#FBF8FD",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
      }}
    >
      <Container maxWidth="sm">
        <Card
          sx={{
            position: "relative",
            p: { xs: 3.5, sm: 4.5 },
            maxWidth: 480,
            mx: "auto",
            borderRadius: "20px",
            border: "1px solid #E7E3EB",
            boxShadow: "0 20px 48px rgba(37, 37, 56, 0.05)",
            bgcolor: "#FFFFFF",
          }}
        >
          {/* Top row: brand left, exit right */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              pb: 2,
              borderBottom: "1px solid #F0EDF6",
            }}
          >
            <RuangAmanLogo />
            <Tooltip title="Kembali ke beranda">
              <IconButton
                component={Link}
                href="/"
                aria-label="Kembali ke beranda"
                size="small"
                sx={{
                  color: "#626477",
                  "&:hover": { color: "#514B7D", bgcolor: "#F3F0F8" },
                  "&:focus-visible": { outline: "2px solid #514B7D", outlineOffset: 2 },
                }}
              >
                <ArrowLeft size={18} variant="Linear" />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Header branding */}
          <Box sx={{ mt: 3.5, mb: 3.5, textAlign: "center" }}>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: 24, sm: 26 },
                fontWeight: 700,
                color: "#252538",
                letterSpacing: "-0.02em",
                mb: 1,
              }}
            >
              Masuk ke Ruang Aman
            </Typography>
            <Typography
              sx={{
                fontSize: 13,
                color: "#626477",
                lineHeight: 1.6,
                maxWidth: 360,
                mx: "auto",
              }}
            >
              Tanpa akun pun kamu tetap bisa melapor dan melacak laporan.
            </Typography>
          </Box>

          {isExpired && (
            <Alert
              severity="warning"
              sx={{
                mb: 3,
                borderRadius: "10px",
                fontSize: 13,
                bgcolor: "#FFF8E6",
                color: "#9A6A12",
                border: "1px solid rgba(154, 106, 18, 0.2)",
              }}
            >
              Sesi kamu telah berakhir atau belum terautentikasi. Silakan masuk
              terlebih dahulu.
            </Alert>
          )}

          {/* Login Form */}
          <Box component="form" onSubmit={submit} autoComplete="off">
            <Stack spacing={2.25}>
              <Box>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#252538",
                    mb: 0.75,
                  }}
                >
                  Nama Pengguna / Email
                </Typography>
                <TextField
                  fullWidth
                  required
                  placeholder="Masukkan nama pengguna atau email"
                  autoComplete="off"
                  value={form.username}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, username: e.target.value }))
                  }
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <User size={18} variant="Linear" color="#626477" />
                        </InputAdornment>
                      ),
                      sx: {
                        borderRadius: "10px",
                        fontSize: 14,
                        bgcolor: "#FFFFFF",
                        "& fieldset": { borderColor: "#E7E3EB" },
                        "&:hover fieldset": { borderColor: "#514B7D" },
                        "&.Mui-focused fieldset": { borderColor: "#514B7D" },
                      },
                    },
                  }}
                />
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#252538",
                    mb: 0.75,
                  }}
                >
                  Kata Sandi
                </Typography>
                <TextField
                  fullWidth
                  required
                  type={show ? "text" : "password"}
                  placeholder="Masukkan kata sandi akunmu"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Key size={18} variant="Linear" color="#626477" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setShow((s) => !s)}
                            aria-label={
                              show
                                ? "Sembunyikan kata sandi"
                                : "Tampilkan kata sandi"
                            }
                          >
                            {show ? (
                              <EyeSlash
                                size={18}
                                variant="Linear"
                                color="#626477"
                              />
                            ) : (
                              <Eye size={18} variant="Linear" color="#626477" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                      sx: {
                        borderRadius: "10px",
                        fontSize: 14,
                        bgcolor: "#FFFFFF",
                        "& fieldset": { borderColor: "#E7E3EB" },
                        "&:hover fieldset": { borderColor: "#514B7D" },
                        "&.Mui-focused fieldset": { borderColor: "#514B7D" },
                      },
                    },
                  }}
                />
              </Box>

              {error && (
                <Alert
                  severity="error"
                  sx={{
                    borderRadius: "10px",
                    fontSize: 13,
                    bgcolor: "#FDF0ED",
                    color: "#C84B31",
                  }}
                >
                  {error}
                </Alert>
              )}

              <Button
                type="submit"
                variant="contained"
                disabled={busy}
                endIcon={
                  <ArrowIcon
                    width={14}
                    height={14}
                    color="#FFFFFF"
                    strokeWidth={2}
                  />
                }
                sx={{
                  mt: 0.5,
                  py: 1.35,
                  borderRadius: "10px",
                  bgcolor: "#514B7D",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: 14.5,
                  textTransform: "none",
                  boxShadow: "0 8px 24px rgba(81, 75, 125, 0.25)",
                  "&:hover": {
                    bgcolor: "#3F3A64",
                  },
                }}
              >
                {busy ? "Memverifikasi…" : "Masuk Sekarang"}
              </Button>
            </Stack>
          </Box>

          <Divider sx={{ my: 3, borderColor: "#E7E3EB" }} />

          <Stack spacing={2.25} sx={{ alignItems: "stretch" }}>
            <Button
              component={Link}
              href="/daftar"
              fullWidth
              sx={{
                height: 44,
                borderRadius: "10px",
                border: "1px solid #DCD8E5",
                bgcolor: "#FFFFFF",
                color: "#252538",
                fontSize: 14,
                fontWeight: 650,
                textTransform: "none",
                boxShadow: "none",
                "&:hover": {
                  bgcolor: "#F7F4FB",
                  borderColor: "#514B7D",
                  boxShadow: "none",
                },
              }}
            >
              Buat akun baru
            </Button>

            <Stack
              direction="row"
              spacing={1.25}
              sx={{
                justifyContent: "center",
                alignItems: "center",
                flexWrap: "wrap",
                rowGap: 0.75,
              }}
            >
              <Box
                component={Link}
                href="/lapor"
                sx={{
                  ...quietLink,
                  "&:hover": { color: "#514B7D", borderBottomColor: "#514B7D" },
                }}
              >
                Lapor tanpa akun
              </Box>
              <Box component="span" sx={{ color: "#C8C4D6", fontSize: 12 }}>
                ·
              </Box>
              <Box
                component={Link}
                href="/pengajuan-universitas"
                sx={{
                  ...quietLink,
                  "&:hover": { color: "#514B7D", borderBottomColor: "#514B7D" },
                }}
              >
                Kerjasama Universitas
              </Box>
            </Stack>
          </Stack>
        </Card>
      </Container>
    </Box>
  );
}
