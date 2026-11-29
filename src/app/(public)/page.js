"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import ReportMockup from "@/components/report/ReportMockup";
import ArrowIcon from "@/components/common/ArrowIcon";
import Reveal from "@/components/common/Reveal";
import { RESPONSE_TIME } from "@/constants/responseTime";

const VALUE_PROPS = [
  {
    title: "Pilihan Lapor Anonim",
    body: "Kamu dapat membuat dan memantau laporan dengan kode khusus tanpa menyertakan nama.",
    icon: (
      <Box
        component="svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M12 2C6.48 2 2 6.48 2 12C2 14.88 3.22 17.48 5.17 19.29"
          stroke="#514B7D"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 6C8.69 6 6 8.69 6 12C6 15.31 8.69 18 12 18"
          stroke="#514B7D"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 10C10.9 10 10 10.9 10 12C10 14.5 11.5 16 13 16"
          stroke="#514B7D"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M17.5 7.5C19.06 8.78 20 10.77 20 13C20 17 17 21 12 22"
          stroke="#514B7D"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </Box>
    ),
  },
  {
    title: "Pendampingan yang Terarah",
    body: "Ditemani pendamping yang sesuai kebutuhanmu: konselor sebaya, psikolog berlisensi, atau Satgas PPKS kampus.",
    icon: (
      <Box
        component="svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          stroke="#514B7D"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </Box>
    ),
  },
  {
    title: "Informasi Lebih Terlindungi",
    body: "Kelola laporan dan bukti secara lebih teratur dengan akses yang dibatasi.",
    icon: (
      <Box
        component="svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
      >
        <rect
          x="3"
          y="11"
          width="18"
          height="11"
          rx="2"
          stroke="#514B7D"
          strokeWidth="2"
        />
        <path
          d="M7 11V7a5 5 0 0110 0v4"
          stroke="#514B7D"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </Box>
    ),
  },
];

const STEPS = [
  {
    num: "01",
    title: "Pilih Cara Melapor",
    desc: "Anonim atau dengan identitas",
  },
  {
    num: "02",
    title: "Ceritakan Pengalamanmu",
    desc: "Sesuai kenyamananmu",
  },
  {
    num: "03",
    title: "Simpan Kode Laporan",
    desc: "Catat kode dan PIN rahasia",
  },
  {
    num: "04",
    title: "Pantau & Dapatkan Dukungan",
    desc: "Lihat kabar dengan tenang",
  },
];

const CHECKLIST_ITEMS = [
  "Simpan progres sebagai draf",
  "Tanda pertanyaan wajib dan opsional yang jelas",
  "Tinjau kembali sebelum mengirim",
];

const VAULT_FILES = [
  {
    name: "tangkapan-layar.png",
    size: "1,2 MB · Tersimpan",
    iconBg: "#EAE7F1",
    iconColor: "#514B7D",
  },
  {
    name: "catatan-kejadian.pdf",
    size: "2,2 MB · Tersimpan",
    iconBg: "#F8E7E2",
    iconColor: "#935C51",
  },
  {
    name: "rekaman-pesan.jpg",
    size: "3,2 MB · Tersimpan",
    iconBg: "#EAE7F1",
    iconColor: "#514B7D",
  },
];

export default function Home() {
  return (
    <Box sx={{ width: "100%", overflow: "hidden" }}>
      {/* SECTION 1: HERO (Figma Node 40:4743 / Section 1: paddingTop: 55px, paddingBottom: 74px) */}
      <Box
        sx={{
          bgcolor: "#FFFFFF",
          pt: { xs: 4, md: "55px" },
          pb: { xs: 6, md: "74px" },
          position: "relative",
          overflowX: "clip",
          overflowY: "visible",
        }}
      >
        {/* Decorative Wavy Bottom Right Vector from Figma (40:4698 hero_asset_bg_bottom) */}
        <Box
          component="svg"
          width="645"
          height="260"
          viewBox="0 0 645 260"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          sx={{
            position: "absolute",
            right: 0,
            bottom: 0,
            pointerEvents: "none",
            zIndex: 0,
            display: { xs: "none", md: "block" },
          }}
        >
          <path
            d="M31.2422 235C88.6875 160 169.312 118 251.953 111C324.516 104 380.953 121 451.5 158C502.898 185 568.406 199 645 185V260H0C1.00781 252 13.1016 242 31.2422 235Z"
            fill="#F2EEFA"
          />
          <path
            d="M181.406 232C237.844 190 282.188 166 349.711 161C407.156 157 469.641 167 546.234 206C581.508 223 615.773 231 645 232V260H140.086C141.094 250 154.195 241 181.406 232Z"
            fill="#E9E1F6"
          />
        </Box>

        <Container
          maxWidth="lg"
          sx={{ position: "relative", zIndex: 1, px: { xs: 2.5, md: 3 } }}
        >
          <Grid
            container
            spacing={{ xs: 4, md: 3 }}
            sx={{ alignItems: { xs: "center", md: "flex-start" } }}
          >
            {/* Left Column: Headline, Subtitle, Actions, Note (Figma Heading 1: paddingTop: 22px) */}
            <Grid size={{ xs: 12, md: 6 }} sx={{ pt: { xs: 1, md: "22px" } }}>
              {/* Heading 1 */}
              <Box sx={{ mb: 2.5 }}>
                <Typography
                  component="h1"
                  sx={{
                    fontFamily:
                      'var(--font-plus-jakarta), "Plus Jakarta Sans", sans-serif',
                    color: "#252538",
                    fontSize: { xs: "2.5rem", sm: "3.3rem", md: "3.75rem" },
                    fontWeight: 700,
                    lineHeight: 1.15,
                    letterSpacing: "-0.025em",
                  }}
                >
                  Setiap cerita berhak
                </Typography>

                <Box
                  sx={{
                    position: "relative",
                    width: "fit-content",
                    display: "inline-block",
                    mt: { xs: 0.25, md: 0.5 },
                  }}
                >
                  <Typography
                    component="span"
                    sx={{
                      fontFamily:
                        'var(--font-plus-jakarta), "Plus Jakarta Sans", sans-serif',
                      color: "#514B7D",
                      fontSize: { xs: "3rem", sm: "4rem", md: "4.85rem" },
                      fontWeight: 700,
                      lineHeight: 1.05,
                      letterSpacing: "-0.03em",
                      display: "block",
                    }}
                  >
                    didengar.
                  </Typography>

                  {/* Exact Brush Stroke Underline from Figma (stroke #F4DED9, width 7) */}
                  <Box
                    component="svg"
                    width="100%"
                    height="15"
                    viewBox="0 0 304 15"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    sx={{
                      position: "absolute",
                      left: 0,
                      bottom: { xs: -12, md: -16 },
                      width: "100%",
                      height: "auto",
                      pointerEvents: "none",
                    }}
                  >
                    <path
                      d="M3.50018 10.6035C3.50018 10.6035 78.6994 4.39068 127 3.60352C194.802 2.49855 300.5 10.6035 300.5 10.6035"
                      stroke="#F4DED9"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                  </Box>
                </Box>
              </Box>

              {/* Subtitle */}
              <Typography
                sx={{
                  fontSize: { xs: 16, md: 19 },
                  fontFamily: 'var(--font-inter), "Inter", sans-serif',
                  color: "#252538",
                  lineHeight: 1.55,
                  maxWidth: 500,
                  fontWeight: 500,
                  mb: 3.5,
                }}
              >
                Ruang aman untuk bercerita, menyimpan bukti, dan menemukan
                pendampingan. Semua dimulai sesuai kesiapanmu.
              </Typography>

              {/* Action Buttons */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ mb: 2.5 }}
              >
                <Button
                  component={Link}
                  href="/lapor"
                  variant="contained"
                  sx={{
                    bgcolor: "#514B7D",
                    color: "#FFFFFF",
                    fontSize: 15.5,
                    fontWeight: 700,
                    px: 3.5,
                    py: 1.35,
                    borderRadius: "12px",
                    textTransform: "none",
                    boxShadow: "none",
                    fontFamily: 'var(--font-inter), "Inter", sans-serif',
                    "&:hover": { bgcolor: "#3F3A64", boxShadow: "none" },
                  }}
                  endIcon={<ArrowIcon width={16} height={16} />}
                >
                  Mulai Melapor
                </Button>

                <Button
                  component={Link}
                  href="#cara-kerja"
                  sx={{
                    bgcolor: "#FFFFFF",
                    border: "1px solid #DCD8E5",
                    color: "#252538",
                    fontSize: 15.5,
                    fontWeight: 700,
                    px: 3.5,
                    py: 1.35,
                    borderRadius: "12px",
                    textTransform: "none",
                    boxShadow: "none",
                    fontFamily: 'var(--font-inter), "Inter", sans-serif',
                    "&:hover": {
                      borderColor: "#514B7D",
                      bgcolor: "#FBF8FD",
                    },
                  }}
                >
                  Pelajari Cara Kerja
                </Button>
              </Stack>

              {/* Privacy Reassurance Note with Exact Shield Checkmark SVG from Figma */}
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ alignItems: "center" }}
              >
                <Box
                  component="svg"
                  width="17"
                  height="17"
                  viewBox="0 0 17 17"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  sx={{ flexShrink: 0 }}
                >
                  <path
                    d="M14.1667 9.20849C14.1667 12.7502 11.6875 14.521 8.74084 15.5481C8.58654 15.6004 8.41893 15.5979 8.26626 15.541C5.31251 14.521 2.83334 12.7502 2.83334 9.20849V4.25016C2.83334 4.06229 2.90797 3.88213 3.04081 3.74929C3.17365 3.61645 3.35382 3.54182 3.54168 3.54182C4.95834 3.54182 6.72918 2.69182 7.96168 1.61516C8.11174 1.48695 8.30264 1.4165 8.50001 1.4165C8.69738 1.4165 8.88828 1.48695 9.03834 1.61516C10.2779 2.69891 12.0417 3.54182 13.4583 3.54182C13.6462 3.54182 13.8264 3.61645 13.9592 3.74929C14.092 3.88213 14.1667 4.06229 14.1667 4.25016V9.20849Z"
                    stroke="#27765C"
                    strokeWidth="1.42"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.375 8.50016L7.79167 9.91683L10.625 7.0835"
                    stroke="#27765C"
                    strokeWidth="1.42"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Box>
                <Typography
                  sx={{
                    fontSize: 12,
                    color: "#626477",
                    fontFamily: 'var(--font-inter), "Inter", sans-serif',
                  }}
                >
                  Kamu dapat memilih untuk melapor tanpa mencantumkan identitas.
                </Typography>
              </Stack>
            </Grid>

            {/* Right Column: Hero Visual with Tilted Mockup and 3 Badges */}
            <Grid
              size={{ xs: 12, md: 6 }}
              sx={{
                display: "flex",
                justifyContent: { xs: "center", md: "flex-end" },
                pl: { xs: 0, md: 2 },
              }}
            >
              <ReportMockup />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* SECTION 2: 3 VALUE PROPOSITIONS (Figma Node 11:403) */}
      <Box sx={{ py: { xs: 5, md: 6 }, bgcolor: "#FBF8FD" }}>
        <Container maxWidth="lg">
          <Grid container spacing={3}>
            {VALUE_PROPS.map((item, idx) => (
              <Grid key={idx} size={{ xs: 12, md: 4 }}>
                {/* Staggered by 70ms: a group of three reads as one motion
                    instead of three independent pops. */}
                <Reveal delay={idx * 70} style={{ height: "100%" }}>
                  <Paper
                    elevation={0}
                    className="ra-lift"
                    sx={{
                      p: "26px",
                      height: "100%",
                      borderRadius: "20px",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #ECE7F3",
                      boxShadow: "0 4px 16px rgba(81, 75, 125, 0.04)",
                      transition: "transform 0.2s, box-shadow 0.2s",
                      "&:hover": {
                        transform: "translateY(-2px)",
                        boxShadow: "0 12px 32px rgba(37, 37, 56, 0.06)",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 39,
                        height: 39,
                        borderRadius: "10px",
                        bgcolor: "#F2EEFA",
                        display: "grid",
                        placeItems: "center",
                        mb: 2.25,
                      }}
                    >
                      {item.icon}
                    </Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: "#252538",
                        mb: 1,
                        fontFamily: "var(--font-plus-jakarta), sans-serif",
                      }}
                    >
                      {item.title}
                    </Typography>
                    <Typography
                      sx={{ fontSize: 13, color: "#626477", lineHeight: 1.55 }}
                    >
                      {item.body}
                    </Typography>
                  </Paper>
                </Reveal>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* SECTION 3: PROSES YANG JELAS (Figma Node 11:404 / bg: #FFFDF5, connected horizontal flow) */}
      <Box
        id="cara-kerja"
        sx={{ py: { xs: 8, md: "90px" }, bgcolor: "#FFFDF5" }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              textAlign: "center",
              maxWidth: 680,
              mx: "auto",
              mb: { xs: 5, md: "55px" },
            }}
          >
            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 800,
                letterSpacing: "0.12em",
                color: "#514B7D",
                textTransform: "uppercase",
                mb: 1.5,
              }}
            >
              PROSES YANG JELAS
            </Typography>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: "1.85rem", md: "2.65rem" },
                fontWeight: 700,
                color: "#252538",
                fontFamily: "var(--font-plus-jakarta), sans-serif",
                mb: 2,
              }}
            >
              Melapor sesuai ritme dan pilihanmu
            </Typography>
            <Typography
              sx={{
                fontSize: 16,
                color: "#626477",
                lineHeight: 1.6,
                maxWidth: 650,
                mx: "auto",
              }}
            >
              Kamu memegang kendali di setiap langkah. Isi sesuai yang kamu
              ingat, dan lewati pertanyaan opsional bila belum siap.
            </Typography>
          </Box>

          {/* Connected Horizontal Flow of 4 Steps (Figma Node 11:236) */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={{ xs: 3, md: 0 }}
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            {STEPS.map((step, idx) => (
              <Stack
                key={step.num}
                direction="row"
                sx={{
                  alignItems: "center",
                  flex: { md: 1 },
                  justifyContent: "space-between",
                  width: { xs: "100%", md: "auto" },
                }}
              >
                {/* Step Item: Circle + Title + Desc */}
                <Stack
                  direction="row"
                  spacing={1.75}
                  sx={{ alignItems: "center" }}
                >
                  <Box
                    sx={{
                      width: 45,
                      height: 45,
                      borderRadius: "50%",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #E7E3EB",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      boxShadow: "0 2px 8px rgba(81, 75, 125, 0.04)",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#514B7D",
                        fontFamily: "var(--font-inter), sans-serif",
                      }}
                    >
                      {step.num}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#252538",
                        fontFamily: "var(--font-plus-jakarta), sans-serif",
                        whiteSpace: { md: "nowrap" },
                      }}
                    >
                      {step.title}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 11.5,
                        color: "#626477",
                        fontFamily: "var(--font-inter), sans-serif",
                        whiteSpace: { md: "nowrap" },
                      }}
                    >
                      {step.desc}
                    </Typography>
                  </Box>
                </Stack>

                {/* Arrow Icon between steps */}
                {idx < STEPS.length - 1 && (
                  <Box
                    component="svg"
                    width="18"
                    height="24"
                    viewBox="0 0 18 24"
                    fill="none"
                    sx={{
                      display: { xs: "none", md: "block" },
                      mx: { md: 1.5, lg: 2.5 },
                      color: "#C5C0CE",
                      flexShrink: 0,
                    }}
                  >
                    <path
                      d="M7 7.5L11.5 12L7 16.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Box>
                )}
              </Stack>
            ))}
          </Stack>
        </Container>
      </Box>

      {/* SECTION 4: LAPORAN TERPANDU (Figma Node 11:405 / bg: #FFFFFF, Browser Mockup Window) */}
      <Box sx={{ py: { xs: 8, md: "100px" }, bgcolor: "#FFFFFF" }}>
        <Container maxWidth="lg">
          <Grid
            container
            spacing={{ xs: 6, md: 8 }}
            sx={{ alignItems: "center" }}
          >
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  color: "#514B7D",
                  textTransform: "uppercase",
                  mb: 1.5,
                }}
              >
                Laporan Terpandu
              </Typography>
              <Typography
                variant="h2"
                sx={{
                  fontSize: { xs: "1.9rem", md: "2.65rem" },
                  fontWeight: 700,
                  color: "#252538",
                  lineHeight: 1.2,
                  maxWidth: 470,
                  fontFamily: "var(--font-plus-jakarta), sans-serif",
                  mb: 2.5,
                }}
              >
                Tidak perlu menceritakan semuanya sekaligus.
              </Typography>
              <Typography
                sx={{
                  fontSize: 16,
                  color: "#626477",
                  lineHeight: 1.65,
                  maxWidth: 472,
                  fontFamily: "var(--font-inter), sans-serif",
                  mb: 3.5,
                }}
              >
                Formulir dibagi menjadi langkah-langkah yang ringan, dengan
                penjelasan sederhana dan pilihan untuk melewati pertanyaan
                tertentu.
              </Typography>

              <Stack spacing={1.5} sx={{ mb: 4 }}>
                {CHECKLIST_ITEMS.map((item, idx) => (
                  <Stack
                    key={idx}
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: "center" }}
                  >
                    <Box
                      sx={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        bgcolor: "#E1EEE7",
                        color: "#305F4E",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Box
                        component="svg"
                        width="10"
                        height="10"
                        viewBox="0 0 12 12"
                        fill="none"
                      >
                        <path
                          d="M2.5 6L5 8.5L9.5 3.5"
                          stroke="#305F4E"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </Box>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#252538",
                        fontFamily: "var(--font-inter), sans-serif",
                      }}
                    >
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>

              {/* Response-time promise sits with the checklist so a reporter
                  knows when to expect a first reply before they submit. */}
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ alignItems: "center", mb: 4 }}
              >
                <Box
                  sx={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    bgcolor: "#EAE7F1",
                    color: "#514B7D",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <Box
                    component="svg"
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="#514B7D"
                      strokeWidth="2"
                    />
                    <path
                      d="M12 7.5V12L15 14"
                      stroke="#514B7D"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </Box>
                </Box>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#252538",
                    fontFamily: 'var(--font-inter), "Inter", sans-serif',
                  }}
                >
                  {RESPONSE_TIME.short}
                </Typography>
              </Stack>

              <Button
                component={Link}
                href="/lapor"
                sx={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#514B7D",
                  p: 0,
                  textTransform: "none",
                  "&:hover": {
                    bgcolor: "transparent",
                    textDecoration: "underline",
                  },
                }}
                endIcon={<ArrowIcon width={14} height={14} strokeWidth={1.4} />}
              >
                Lihat alur pelaporan
              </Button>
            </Grid>

            {/* Right: Browser Window Mockup from Figma (Node 11:268, tilted 1deg to right) */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper
                elevation={0}
                sx={{
                  borderRadius: "17px",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #E7E3EB",
                  boxShadow: "0 20px 48px rgba(37, 37, 56, 0.08)",
                  overflow: "hidden",
                  transform: { md: "rotate(1deg)" },
                  transition: "transform 0.2s ease",
                }}
              >
                {/* Browser Window Header Chrome */}
                <Box
                  sx={{
                    height: 42,
                    bgcolor: "#F5F3F7",
                    borderBottom: "1px solid #E7E3EB",
                    px: 2,
                    display: "flex",
                    alignItems: "center",
                    position: "relative",
                  }}
                >
                  {/* 3 Window Dots */}
                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{ position: "absolute", left: 16 }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: "#D2CCD9",
                      }}
                    />
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: "#D2CCD9",
                      }}
                    />
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: "#D2CCD9",
                      }}
                    />
                  </Stack>

                  {/* Address Bar Pill */}
                  <Box
                    sx={{
                      width: 208,
                      height: 28,
                      borderRadius: "6px",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #E7E3EB",
                      display: "grid",
                      placeItems: "center",
                      mx: "auto",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: "#626477",
                        fontFamily: "var(--font-inter), sans-serif",
                      }}
                    >
                      ruangaman.id/lapor
                    </Typography>
                  </Box>
                </Box>

                {/* Window Content */}
                <Box sx={{ p: { xs: 2.5, sm: "30px 38px 32px 38px" } }}>
                  <Stack
                    direction="row"
                    sx={{
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 11.5,
                        fontWeight: 500,
                        color: "#626477",
                        fontFamily: "var(--font-inter), sans-serif",
                      }}
                    >
                      Langkah 2 dari 5
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "#514B7D",
                        fontFamily: "var(--font-inter), sans-serif",
                      }}
                    >
                      40%
                    </Typography>
                  </Stack>

                  <Box
                    sx={{
                      width: "100%",
                      height: 5,
                      bgcolor: "#F2EEFA",
                      borderRadius: 4,
                      mb: 2.5,
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        width: "40%",
                        height: "100%",
                        bgcolor: "#514B7D",
                        borderRadius: 4,
                      }}
                    />
                  </Box>

                  <Typography
                    variant="h3"
                    sx={{
                      fontSize: 21,
                      fontWeight: 700,
                      color: "#252538",
                      fontFamily: "var(--font-plus-jakarta), sans-serif",
                      mb: 0.75,
                    }}
                  >
                    Ceritakan pengalamanmu
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 13,
                      color: "#626477",
                      mb: 2,
                      fontFamily: "var(--font-inter), sans-serif",
                    }}
                  >
                    Kamu dapat menulis sebanyak atau sesedikit yang kamu
                    inginkan.
                  </Typography>

                  <Box
                    sx={{
                      p: 2,
                      minHeight: 120,
                      borderRadius: "12px",
                      border: "1px solid #E5E1EC",
                      bgcolor: "#FFFFFF",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      mb: 2.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 13.5,
                        color: "#8E90A3",
                        fontFamily: "var(--font-inter), sans-serif",
                      }}
                    >
                      Saya ingin menceritakan...
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: "#8E90A3",
                        fontFamily: "var(--font-inter), sans-serif",
                      }}
                    >
                      Informasi ini dapat dilengkapi nanti
                    </Typography>
                  </Box>

                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: "#626477",
                        cursor: "pointer",
                        fontFamily: "var(--font-inter), sans-serif",
                        "&:hover": { textDecoration: "underline" },
                      }}
                    >
                      Lewati dulu
                    </Typography>
                    <Button
                      variant="contained"
                      sx={{
                        bgcolor: "#514B7D",
                        color: "#FFFFFF",
                        fontSize: 13,
                        fontWeight: 700,
                        borderRadius: "10px",
                        px: 2.5,
                        py: 1,
                        textTransform: "none",
                        boxShadow: "none",
                        fontFamily: "var(--font-inter), sans-serif",
                        "&:hover": { bgcolor: "#3F3A64", boxShadow: "none" },
                      }}
                      endIcon={
                        <ArrowIcon width={14} height={14} strokeWidth={1.4} />
                      }
                    >
                      Lanjutkan
                    </Button>
                  </Stack>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* SECTION 5: BRANKAS BUKTI DIGITAL (Figma Node 11:309 / bg: #F0F6F2 mint) */}
      <Box sx={{ py: { xs: 8, md: "90px" }, bgcolor: "#F0F6F2" }}>
        <Container maxWidth="lg">
          <Grid
            container
            spacing={{ xs: 6, md: 8 }}
            sx={{ alignItems: "center" }}
          >
            {/* Left: Vault files card (Figma Node 11:311, tilted -1deg to left) */}
            <Grid size={{ xs: 12, md: 6 }} sx={{ order: { xs: 2, md: 1 } }}>
              <Box
                sx={{
                  width: "100%",
                  maxWidth: 594,
                  bgcolor: "#FFFFFF",
                  borderRadius: "17px",
                  border: "1px solid #D5E5DA",
                  boxShadow: "0 20px 48px rgba(37, 37, 56, 0.06)",
                  p: { xs: 2.5, sm: "22px" },
                  transform: { md: "rotate(-1deg)" },
                  transition: "transform 0.2s ease",
                }}
              >
                {/* Header (Figma Node 11:312) */}
                <Stack
                  direction="row"
                  sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    pb: 2,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.2}
                    sx={{ alignItems: "center" }}
                  >
                    <Box
                      component="svg"
                      width="24"
                      height="24"
                      viewBox="0 0 25 25"
                      fill="none"
                    >
                      <path
                        d="M15.2944 17.1544L21.2935 17.0497C21.8457 17.0401 22.3012 17.4799 22.3108 18.0321L22.3631 21.0316C22.3728 21.5838 21.933 22.0393 21.3808 22.0489L15.3817 22.1537C14.8295 22.1633 14.374 21.7235 14.3644 21.1713L14.312 18.1717C14.3024 17.6195 14.7422 17.1641 15.2944 17.1544Z"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        stroke="#514B7D"
                      />
                      <path
                        d="M10.3475 20.2412L4.34845 20.3459C3.8181 20.3552 3.30579 20.1534 2.92423 19.7849C2.54267 19.4164 2.32311 18.9115 2.31385 18.3811L2.08697 5.38309C2.07771 4.85274 2.27952 4.34043 2.64799 3.95887C3.01645 3.57731 3.52141 3.35775 4.05176 3.34849L7.95117 3.28043C8.28554 3.27131 8.61687 3.34621 8.91481 3.49826C9.21276 3.65032 9.46781 3.87467 9.65662 4.1508L10.4874 5.33648C10.6743 5.60979 10.9262 5.83242 11.2204 5.98439C11.5145 6.13636 11.8418 6.21292 12.1729 6.20719L20.1017 6.0688C20.632 6.05954 21.1443 6.26134 21.5259 6.62981C21.9075 6.99828 22.127 7.50324 22.1363 8.03359L22.1799 10.5332"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        stroke="#514B7D"
                      />
                      <path
                        d="M20.2937 17.0673L20.2588 15.0676C20.2495 14.5372 20.0299 14.0323 19.6484 13.6638C19.2668 13.2953 18.7545 13.0935 18.2242 13.1028C17.6938 13.112 17.1888 13.3316 16.8204 13.7132C16.4519 14.0947 16.2501 14.607 16.2594 15.1374L16.2943 17.1371"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        stroke="#514B7D"
                      />
                    </Box>
                    <Typography
                      sx={{ fontSize: 16, fontWeight: 700, color: "#252538" }}
                    >
                      Brankas Bukti
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: 11, color: "#626477" }}>
                    3 berkas
                  </Typography>
                </Stack>

                {/* 3 File Rows separated by borderTop (Figma Node 11:323, 11:339, 11:355) */}
                <Box sx={{ width: "100%" }}>
                  {VAULT_FILES.map((file, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        py: "13px",
                        borderTop: "1px solid #E7E3EB",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.5}
                        sx={{ alignItems: "center" }}
                      >
                        {/* File icon in rounded box (Figma 37x37, r:9) */}
                        <Box
                          component="svg"
                          width="37"
                          height="37"
                          viewBox="0 0 38 38"
                          fill="none"
                        >
                          <rect
                            width="37"
                            height="37"
                            rx="9"
                            fill={file.iconBg}
                          />
                          <path
                            d="M14.45 26.4C14.05 26.4 13.67 26.25 13.38 25.98C13.1 25.7 12.93 25.32 12.93 24.92L12.72 12.93C12.71 12.53 12.86 12.14 13.14 11.86C13.41 11.57 13.79 11.41 14.19 11.4L20.19 11.29C20.43 11.29 20.66 11.33 20.88 11.42C21.1 11.51 21.31 11.64 21.48 11.8L24.21 14.45C24.39 14.61 24.52 14.81 24.62 15.03C24.71 15.24 24.76 15.48 24.77 15.72L24.92 24.71C24.93 25.11 24.78 25.5 24.5 25.78C24.23 26.07 23.85 26.23 23.45 26.24L14.45 26.4Z"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            stroke={file.iconColor}
                          />
                          <path
                            d="M20.19 11.29L20.25 15.04C20.26 15.24 20.34 15.43 20.48 15.57C20.63 15.71 20.82 15.78 21.02 15.78L24.77 15.72"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            stroke={file.iconColor}
                          />
                          <path
                            d="M17.28 16.6L15.78 16.62"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            stroke={file.iconColor}
                          />
                          <path
                            d="M21.83 19.52L15.83 19.62"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            stroke={file.iconColor}
                          />
                          <path
                            d="M21.88 22.52L15.89 22.62"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            stroke={file.iconColor}
                          />
                        </Box>
                        <Box>
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 650,
                              color: "#252538",
                            }}
                          >
                            {file.name}
                          </Typography>
                          <Typography sx={{ fontSize: 11, color: "#626477" }}>
                            {file.size}
                          </Typography>
                        </Box>
                      </Stack>

                      {/* Shield checkmark icon (Figma Node 11:336) */}
                      <Box
                        component="svg"
                        width="19"
                        height="24"
                        viewBox="0 0 19 25"
                        fill="none"
                      >
                        <path
                          d="M15.2202 12.8006C15.2857 16.55 12.6938 18.4705 9.59325 19.6123C9.43086 19.6705 9.25337 19.671 9.09069 19.6136C5.94482 18.5883 3.2875 16.7594 3.22205 13.01L3.13043 7.7608C3.12696 7.56192 3.20263 7.3698 3.34081 7.22672C3.47898 7.08363 3.66834 7.0013 3.86722 6.99783C5.367 6.97165 7.226 6.03906 8.51091 4.87646C8.66741 4.73796 8.8682 4.65985 9.07715 4.65621C9.2861 4.65256 9.4895 4.72361 9.65073 4.85656C10.9831 5.98098 12.8659 6.84075 14.3656 6.81458C14.5645 6.8111 14.7566 6.88678 14.8997 7.02496C15.0428 7.16313 15.1251 7.35249 15.1286 7.55137L15.2202 12.8006Z"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          stroke="#27765C"
                        />
                        <path
                          d="M6.95843 12.1943L8.48438 13.6679L11.4316 10.616"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          stroke="#27765C"
                        />
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Grid>

            {/* Right: Copy & CTA (Figma Node 11:372) */}
            <Grid size={{ xs: 12, md: 6 }} sx={{ order: { xs: 1, md: 2 } }}>
              <Box sx={{ maxWidth: 517 }}>
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: "1.43px",
                    color: "#514B7D",
                    textTransform: "uppercase",
                    mb: 1.5,
                  }}
                >
                  Brankas Bukti Digital
                </Typography>
                <Typography
                  variant="h2"
                  sx={{
                    fontSize: { xs: "1.9rem", md: "2.65rem" },
                    fontWeight: 650,
                    color: "#252538",
                    lineHeight: 1.2,
                    mb: 2.2,
                  }}
                >
                  Simpan berkas penting sebelum kamu memutuskan.
                </Typography>
                <Typography
                  sx={{
                    fontSize: 16,
                    color: "#626477",
                    lineHeight: 1.75,
                    mb: 3.5,
                  }}
                >
                  Kelola foto, tangkapan layar, atau dokumen dalam satu tempat.
                  Hubungkan ke laporan hanya ketika kamu siap.
                </Typography>

                <Button
                  component={Link}
                  href="/brankas"
                  variant="contained"
                  sx={{
                    bgcolor: "#514B7D",
                    color: "#FFFFFF",
                    fontSize: 16,
                    fontWeight: 650,
                    px: "18px",
                    height: 44,
                    borderRadius: "11px",
                    textTransform: "none",
                    boxShadow: "none",
                    "&:hover": { bgcolor: "#3F3A64", boxShadow: "none" },
                  }}
                  endIcon={<ArrowIcon width={16} height={16} />}
                >
                  Buka Brankas Bukti
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* SECTION 6: KERJA SAMA UNIVERSITAS */}
      <Box sx={{ py: { xs: 8, md: "90px" }, bgcolor: "#FFFFFF" }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              bgcolor: "#252538",
              borderRadius: "24px",
              px: { xs: 3, sm: 5, md: 7 },
              py: { xs: 5, md: 7 },
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "minmax(0, 1.05fr) minmax(0, 1fr)",
              },
              gap: { xs: 5, md: 7 },
              alignItems: "start",
            }}
          >
            {/* Left: argument + CTA */}
            <Box>
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "1.43px",
                  textTransform: "uppercase",
                  color: "#B9B2E0",
                  mb: 1.75,
                }}
              >
                Untuk Universitas
              </Typography>
              <Typography
                component="h2"
                sx={{
                  fontFamily:
                    'var(--font-plus-jakarta), "Plus Jakarta Sans", sans-serif',
                  fontSize: { xs: "1.75rem", md: "2.3rem" },
                  fontWeight: 650,
                  color: "#FFFFFF",
                  lineHeight: 1.22,
                  letterSpacing: "-0.02em",
                  mb: 2,
                }}
              >
                Buka jalur pendampingan di kampusmu.
              </Typography>
              <Typography
                sx={{
                  fontSize: 15,
                  color: "rgba(255,255,255,0.72)",
                  lineHeight: 1.7,
                  mb: 3.5,
                }}
              >
                Satu ruang terkelola untuk menerima laporan mahasiswa dan
                menautkan layanan bantuan kampus.
              </Typography>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.25}
                sx={{ alignItems: { sm: "center" } }}
              >
                <Button
                  component={Link}
                  href="/pengajuan-universitas"
                  variant="contained"
                  endIcon={
                    <ArrowIcon width={14} height={14} stroke="#252538" />
                  }
                  sx={{
                    bgcolor: "#FFFFFF",
                    color: "#252538",
                    fontSize: 15,
                    fontWeight: 650,
                    px: 2.5,
                    height: 44,
                    borderRadius: "11px",
                    textTransform: "none",
                    boxShadow: "none",
                    "&:hover": { bgcolor: "#EFECF6", boxShadow: "none" },
                  }}
                >
                  Ajukan kerjasama
                </Button>
              </Stack>
            </Box>

            {/* Right: concrete steps, no marketing filler */}
            <Box
              id="alur-kerja-sama"
              component="ol"
              sx={{
                listStyle: "none",
                m: 0,
                p: 0,
                borderTop: "1px solid rgba(255,255,255,0.14)",
              }}
            >
              {[
                {
                  title: "Ajukan",
                  body: "Data kampus, akun pengelola, dokumen persetujuan.",
                },
                {
                  title: "Ditinjau",
                  body: "Ruang Aman memeriksa dokumen pengajuan.",
                },
                { title: "Aktif", body: "Kampus muncul di pilihan pelapor." },
              ].map((step, i) => (
                <Box
                  component="li"
                  key={step.title}
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "32px minmax(0, 1fr)",
                    columnGap: 2,
                    py: 2.25,
                    borderBottom: "1px solid rgba(255,255,255,0.14)",
                  }}
                >
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      border: "1px solid rgba(255,255,255,0.28)",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#B9B2E0",
                    }}
                  >
                    {i + 1}
                  </Box>
                  <Box>
                    <Typography
                      sx={{
                        fontSize: 14.5,
                        fontWeight: 650,
                        color: "#FFFFFF",
                        mb: 0.35,
                      }}
                    >
                      {step.title}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: "rgba(255,255,255,0.62)",
                        lineHeight: 1.65,
                      }}
                    >
                      {step.body}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
