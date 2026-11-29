"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import { ArrowLeft, Eye, EyeSlash, Sms } from "iconsax-react";
import { useAuth } from "@/context/AuthContext";
import { authService, universityService } from "@/services/services";
import { withToast } from "@/services/toastAction";
import { setToken } from "@/services/apiClient";
import RuangAmanLogo from "@/components/common/RuangAmanLogo";
import Field, { fieldSx } from "@/components/common/Field";
import ArrowIcon from "@/components/common/ArrowIcon";

const quietLink = {
  color: "#626477",
  fontSize: 12.5,
  fontWeight: 600,
  textDecoration: "none",
  borderBottom: "1px solid transparent",
  transition: "color 0.15s ease, border-color 0.15s ease",
};

export default function DaftarPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({
    username: "",
    password: "",
    confirm_password: "",
    display_name: "",
    email: "",
    phone: "",
    university_id: "",
    role: "pelapor",
  });
  const [universities, setUniversities] = useState([]);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Set once the account exists but still needs its email confirmed.
  const [registered, setRegistered] = useState(null);

  useEffect(() => {
    universityService
      .list()
      .then((data) =>
        setUniversities(Array.isArray(data) ? data : data?.data || []),
      )
      .catch(() => setUniversities([]));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedUser = form.username.trim();
    if (trimmedUser.length < 3 || trimmedUser.length > 50) {
      setError("Nama pengguna harus 3 sampai 50 karakter.");
      return;
    }
    if (form.password.length < 6 || form.password.length > 72) {
      setError("Kata sandi harus 6 sampai 72 karakter.");
      return;
    }
    if (form.confirm_password && form.password !== form.confirm_password) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    // The backend now requires all six fields.
    if (!form.display_name.trim()) {
      setError("Nama tampilan wajib diisi. Nama samaran diperbolehkan.");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    if (form.phone.trim().length < 8 || form.phone.trim().length > 20) {
      setError("Nomor kontak harus 8 sampai 20 karakter.");
      return;
    }
    if (!form.university_id) {
      setError("Pilih universitasmu.");
      return;
    }

    setBusy(true);
    const {
      ok,
      result,
      error: err,
    } = await withToast(
      authService.register({
        username: trimmedUser,
        password: form.password,
        display_name: form.display_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        university_id: form.university_id,
        role: form.role,
      }),
      { loading: "Membuat akun…", success: "Akun berhasil dibuat." },
    );
    setBusy(false);

    if (!ok) {
      setError(
        err?.status === 409
          ? "Nama pengguna tersebut sudah dipakai. Silakan gunakan nama lain."
          : err?.message || "Pendaftaran gagal. Silakan coba kembali.",
      );
      return;
    }

    // A new account has no session until its email is confirmed, so the form
    // hands off to the verification screen instead of logging in.
    if (result?.verification_email_sent !== false || !result?.token) {
      setRegistered({ username: trimmedUser, sent: result?.verification_email_sent !== false });
      return;
    }

    // Older backend revision: registers and hands back a token straight away.
    setToken(result.token);
    const loginRes = await withToast(
      login({ username: trimmedUser, password: form.password }),
      {
        loading: "Masuk ke akun baru…",
        success: "Selamat datang di Ruang Aman.",
      },
    );
    router.push(
      loginRes.ok && form.role === "satgas" ? "/satgas/dashboard" : "/riwayat",
    );
  };

  const resendVerification = async () => {
    if (!registered) return;
    const { ok } = await withToast(
      authService.sendVerification(registered.username),
      { loading: "Mengirim ulang tautan…", success: "Tautan verifikasi dikirim." },
    );
    if (ok) setRegistered((r) => ({ ...r, sent: true }));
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
        {registered ? (
          <Card
            sx={{
              p: { xs: 3.5, sm: 4.5 },
              maxWidth: 500,
              mx: "auto",
              borderRadius: "20px",
              border: "1px solid #E7E3EB",
              boxShadow: "0 20px 48px rgba(37, 37, 56, 0.05)",
              bgcolor: "#FFFFFF",
              textAlign: "center",
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                bgcolor: "#E8EFFA",
                color: "#466B9D",
                display: "grid",
                placeItems: "center",
                mx: "auto",
                mb: 2.5,
              }}
            >
              <Sms size={26} variant="Bulk" color="currentColor" />
            </Box>
            <Typography
              variant="h2"
              sx={{ fontSize: 22, fontWeight: 700, color: "#252538", mb: 1 }}
            >
              Cek emailmu untuk verifikasi
            </Typography>
            <Typography sx={{ fontSize: 13, color: "#626477", lineHeight: 1.65, mb: 3 }}>
              Akun <strong>@{registered.username}</strong> sudah dibuat. Kami mengirim tautan
              verifikasi ke email yang kamu daftarkan. Tautan berlaku 30 menit dan hanya bisa
              dipakai sekali.
            </Typography>

            {!registered.sent && (
              <Alert severity="info" sx={{ borderRadius: "10px", fontSize: 12.5, mb: 2.5, textAlign: "left" }}>
                Email verifikasi belum terkirim. Coba kirim ulang, atau hubungi pengelola kampus
                bila tetap tidak masuk.
              </Alert>
            )}

            <Stack spacing={1.5}>
              <Button
                onClick={resendVerification}
                variant="contained"
                sx={{
                  py: 1.3,
                  borderRadius: "10px",
                  bgcolor: "#514B7D",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: 14,
                  textTransform: "none",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "#3F3A64", boxShadow: "none" },
                }}
              >
                Kirim ulang tautan
              </Button>
              <Button
                component={Link}
                href="/login"
                sx={{
                  color: "#514B7D",
                  fontSize: 13,
                  fontWeight: 650,
                  textTransform: "none",
                  "&:hover": { bgcolor: "transparent", textDecoration: "underline" },
                }}
              >
                Sudah verifikasi? Masuk
              </Button>
              <Typography sx={{ fontSize: 11.5, color: "#85818C", lineHeight: 1.6 }}>
                Tidak perlu akun untuk melapor. Pelaporan anonim tetap tersedia.
              </Typography>
            </Stack>
          </Card>
        ) : (
        <Card
          sx={{
            position: "relative",
            p: { xs: 3.5, sm: 4.5 },
            maxWidth: 500,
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
                  "&:focus-visible": {
                    outline: "2px solid #514B7D",
                    outlineOffset: 2,
                  },
                }}
              >
                <ArrowLeft size={18} variant="Linear" />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Header branding */}
          <Box sx={{ mt: 3, mb: 3, textAlign: "center" }}>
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
              Buat Akun Ruang Aman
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
              Akun bersifat opsional. Nama samaran diperbolehkan.
            </Typography>
          </Box>

          {/* Registration Form */}
          <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
              <Field
                label="Nama pengguna"
                required
                hint="Minimal 3 karakter. Nama samaran diperbolehkan."
              >
                <TextField
                  fullWidth
                  required
                  placeholder="Masukkan nama pengguna"
                  value={form.username}
                  onChange={set('username')}
                  slotProps={{ input: { 'aria-label': 'Nama pengguna' } }}
                  sx={fieldSx}
                />
              </Field>

              <Field label="Kata sandi" required hint="Minimal 6 karakter.">
                <TextField
                  fullWidth
                  required
                  type={show ? 'text' : 'password'}
                  placeholder="Masukkan kata sandi"
                  value={form.password}
                  onChange={set('password')}
                  slotProps={{
                    input: {
                      'aria-label': 'Kata sandi',
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setShow((s) => !s)}
                            aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                            sx={{ color: '#626477' }}
                          >
                            {show ? <EyeSlash size={18} variant="Linear" /> : <Eye size={18} variant="Linear" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={fieldSx}
                />
              </Field>

              <Field label="Nama tampilan" required hint="Boleh nama samaran atau inisial.">
                <TextField
                  fullWidth
                  required
                  placeholder="Masukkan nama tampilan"
                  value={form.display_name}
                  onChange={set('display_name')}
                  slotProps={{ input: { 'aria-label': 'Nama tampilan' } }}
                  sx={fieldSx}
                />
              </Field>

              <Field label="Email" required hint="Dipakai untuk menerima kabar laporan.">
                <TextField
                  fullWidth
                  required
                  type="email"
                  placeholder="nama@email.com"
                  value={form.email}
                  onChange={set('email')}
                  slotProps={{ input: { 'aria-label': 'Email' } }}
                  sx={fieldSx}
                />
              </Field>

              <Field label="Nomor WhatsApp / HP" required hint="8 sampai 20 karakter.">
                <TextField
                  fullWidth
                  required
                  placeholder="Masukkan nomor WhatsApp"
                  value={form.phone}
                  onChange={set('phone')}
                  slotProps={{ input: { 'aria-label': 'Nomor WhatsApp atau HP' } }}
                  sx={fieldSx}
                />
              </Field>

              <Field
                label="Kampus"
                required
                hint="Dipakai otomatis saat melapor, tidak memberi akses Satgas."
              >
                <Autocomplete
                  options={universities}
                  getOptionLabel={(u) => u.name || ''}
                  isOptionEqualToValue={(o, v) => o.id === v.id}
                  value={universities.find((u) => u.id === form.university_id) || null}
                  onChange={(_, val) =>
                    setForm((f) => ({ ...f, university_id: val?.id || '' }))
                  }
                  noOptionsText="Kampus belum terdaftar"
                  sx={{ '& .MuiOutlinedInput-root': fieldSx['& .MuiOutlinedInput-root'] }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      placeholder="Cari universitas"
                      slotProps={{
                        ...params.slotProps,
                        htmlInput: { ...params.slotProps.htmlInput, 'aria-label': 'Kampus' },
                      }}
                    />
                  )}
                />
              </Field>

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
                  py: 1.35,
                  borderRadius: "10px",
                  bgcolor: "#514B7D",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: 14.5,
                  textTransform: "none",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "#3F3A64", boxShadow: "none" },
                }}
              >
                {busy ? "Mendaftarkan…" : "Daftar akun"}
              </Button>
            </Stack>
          </Box>

          <Divider sx={{ my: 3, borderColor: "#E7E3EB" }} />

          <Stack spacing={2.25} sx={{ alignItems: "stretch" }}>
            <Button
              component={Link}
              href="/login"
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
              Kembali Ke Login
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
                Kerja sama universitas
              </Box>
            </Stack>
          </Stack>
        </Card>
        )}
      </Container>
    </Box>
  );
}
