"use client";

import { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Dialog from "@mui/material/Dialog";
import Divider from "@mui/material/Divider";
import {
  Building4,
  DocumentDownload,
  SearchNormal1,
  TickCircle,
  CloseCircle,
  Send2,
  RefreshCircle,
} from "iconsax-react";
import { superAdminService, formatDate } from "@/services/services";
import { getToken } from "@/services/apiClient";
import { withToast } from "@/services/toastAction";
import { FilterSelect } from "@/components/dashboard/FilterSelect";
import {
  C,
  EmptyState,
  LabeledField,
  StatusDotBadge,
  SurfaceCard,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
} from "@/components/dashboard/PortalUI";

// Retry is possible only when the email never arrived: `sent` hides the action
// (the endpoint refuses a resend anyway) and `pending` has nothing to resend.
const canResend = (row) =>
  row?.status !== 'pending' &&
  ['not_sent', 'failed'].includes(String(row?.notification_status || ''));

const STATUS_LABEL = {
  pending: "Menunggu tinjauan",
  approved: "Disetujui",
  rejected: "Ditolak",
};

const STATUS_TONE = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export default function AdminPengajuanPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => {
    superAdminService
      .universityApplications()
      .then((data) => setRows(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setRows([]);
        setError(e.message || "Gagal memuat pengajuan universitas.");
      });
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!rows) return null;
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const matchStatus = !statusFilter || r.status === statusFilter;
      const matchQuery =
        !q ||
        r.university_name?.toLowerCase().includes(q) ||
        r.admin_username?.toLowerCase().includes(q) ||
        r.admin_email?.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [rows, statusFilter, search]);

  const review = async (decision) => {
    if (!detail) return;
    if (decision === "reject" && !note.trim()) return;
    setBusy(true);
    const { ok, result } = await withToast(
      superAdminService.reviewApplication(detail.id, {
        decision,
        ...(decision === "reject" ? { review_note: note.trim() } : {}),
      }),
      {
        loading: "Menyimpan keputusan…",
        success:
          decision === "approve"
            ? "Pengajuan disetujui."
            : "Pengajuan ditolak.",
      },
    );
    setBusy(false);
    if (!ok) return;

    const updated = result?.data || result;
    // SMTP failure keeps the decision; surface it instead of claiming an email went out.
    if (updated?.notification_status === "failed") {
      setError(
        'Keputusan tersimpan, tetapi email pemberitahuan gagal dikirim. Gunakan "Kirim ulang email".',
      );
    }
    setDetail(null);
    setNote("");
    load();
  };

  const resend = async (row) => {
    const { ok } = await withToast(
      superAdminService.notifyApplication(row.id),
      {
        loading: "Mengirim ulang email…",
        success: "Email status dikirim.",
      },
    );
    if (ok) load();
  };

  const downloadDoc = async (row) => {
    // The endpoint accepts the JWT via ?token= and exposes Content-Disposition,
    // so the real filename comes from the response rather than a guess.
    const token = getToken();
    const base =
      process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
      "https://ruang-aman-backend.vercel.app";
    try {
      const res = await fetch(
        `${base}/api/superadmin/university-applications/${row.id}/document?token=${encodeURIComponent(token || "")}`,
      );
      if (!res.ok) throw new Error("Dokumen tidak dapat diunduh.");
      const disposition = res.headers.get("content-disposition") || "";
      const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
      const fileName = match ? decodeURIComponent(match[1]) : row.document_file_name;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName || `dokumen-${row.id}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Dokumen tidak dapat diunduh.");
    }
  };

  return (
    <Box>
      

      {error && (
        <Alert
          severity="info"
          sx={{ mb: 2, borderRadius: "8px", fontSize: "0.82rem" }}
        >
          {error}
        </Alert>
      )}

      <SurfaceCard noPadding>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.25}
          sx={{ p: 2, borderBottom: `1px solid ${C.hairline}` }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder="Cari universitas, username, atau email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchNormal1 size={15} variant="Linear" color={C.meta} />
                  </InputAdornment>
                ),
              },
            }}
            sx={inputSx}
          />
          <FilterSelect
            value={statusFilter}
            onChange={setStatusFilter}
            label="Status"
            minWidth={210}
            options={[
              { value: "", label: "Semua status" },
              ...Object.entries(STATUS_LABEL).map(([k, v]) => ({ value: k, label: v })),
            ]}
          />
        </Stack>

        {!filtered ? (
          <Skeleton variant="rectangular" height={240} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Tidak ada pengajuan"
            description="Pengajuan dari kampus akan muncul di sini untuk ditinjau."
          />
        ) : (
          <Stack divider={<Divider sx={{ borderColor: C.hairline }} />}>
            {filtered.map((row) => (
              <Box key={row.id} sx={{ px: 2.5, py: 2 }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  sx={{
                    alignItems: { sm: "center" },
                    justifyContent: "space-between",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.75}
                    sx={{ alignItems: "center", minWidth: 0 }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: "8px",
                        bgcolor: C.plumSoft,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Building4 size={18} variant="Linear" color={C.plum} />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: "0.86rem",
                          fontWeight: 600,
                          color: C.ink,
                        }}
                        noWrap
                      >
                        {row.university_name}
                      </Typography>
                      <Typography
                        sx={{ fontSize: "0.72rem", color: C.meta, mt: 0.25 }}
                        noWrap
                      >
                        {[row.city, row.province].filter(Boolean).join(", ") ||
                          "Lokasi belum diisi"}{" "}
                        · @{row.admin_username}
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{
                      alignItems: "center",
                      flexWrap: "wrap",
                      rowGap: 0.75,
                      flexShrink: 0,
                    }}
                  >
                    <StatusDotBadge
                      label={STATUS_LABEL[row.status] || row.status}
                      tone={STATUS_TONE[row.status] || "neutral"}
                    />
                    <Button
                      size="small"
                      onClick={async () => {
                        setDetail(row);
                        setNote("");
                        // The dedicated endpoint carries `email_domain` and the
                        // file metadata without shipping the document body.
                        try {
                          const res = await superAdminService.universityApplication(row.id);
                          const full = res?.data || res;
                          if (full) setDetail((cur) => (cur?.id === row.id ? { ...row, ...full } : cur));
                        } catch {}
                      }}
                      sx={{
                        ...secondaryBtnSx,
                        py: 0.4,
                        px: 1.25,
                        fontSize: "0.75rem",
                      }}
                    >
                      Tinjau
                    </Button>
                    {canResend(row) && (
                      <IconButton
                        size="small"
                        onClick={() => resend(row)}
                        aria-label="Kirim ulang email status"
                        sx={{ color: C.meta }}
                      >
                        <RefreshCircle size={16} variant="Linear" />
                      </IconButton>
                    )}
                  </Stack>
                </Stack>

                <Typography
                  sx={{ fontSize: "0.72rem", color: C.meta, mt: 1.25 }}
                >
                  {row.document_file_name || "Tanpa dokumen"} · diajukan{" "}
                  {formatDate(row.created_at_iso)}
                  {row.review_note ? ` · catatan: ${row.review_note}` : ""}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}
      </SurfaceCard>

      <Dialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { sx: { borderRadius: "12px" } } }}
      >
        {detail && (
          <Box sx={{ display: "flex", flexDirection: "column", maxHeight: "85vh" }}>
            <Box
              sx={{ px: 2.5, py: 1.75, borderBottom: `1px solid ${C.line}` }}
            >
              <Typography
                sx={{ fontSize: "0.95rem", fontWeight: 600, color: C.ink }}
              >
                {detail.university_name}
              </Typography>
              <Typography sx={{ fontSize: "0.75rem", color: C.meta, mt: 0.25 }}>
                {detail.id} · {STATUS_LABEL[detail.status] || detail.status}
              </Typography>
            </Box>

            <Box sx={{ flex: 1, overflowY: "auto", p: 2.5 }}>
              <Stack spacing={1.75}>
                {[
                  [
                    "Kota / provinsi",
                    [detail.city, detail.province].filter(Boolean).join(", ") ||
                      "—",
                  ],
                  [
                    "Pemegang akun",
                    detail.contact_name || detail.admin_name || "—",
                  ],
                  ["Email", detail.admin_email || detail.contact_email || "—"],
                  ["Kontak", detail.contact_phone || "—"],
                  [
                    "Domain email kampus",
                    detail.email_domain || "Tanpa pembatasan domain",
                  ],
                  ["Diajukan", formatDate(detail.created_at)],
                ].map(([label, value]) => (
                  <Stack
                    key={label}
                    direction="row"
                    spacing={2}
                    sx={{ justifyContent: "space-between" }}
                  >
                    <Typography sx={{ fontSize: "0.75rem", color: C.meta }}>
                      {label}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.78rem",
                        color: C.ink,
                        textAlign: "right",
                        wordBreak: "break-word",
                        maxWidth: "62%",
                      }}
                    >
                      {value}
                    </Typography>
                  </Stack>
                ))}

                {detail.reason && (
                  <Box sx={{ pt: 1.75, borderTop: `1px solid ${C.hairline}` }}>
                    <Typography
                      sx={{ fontSize: "0.75rem", color: C.meta, mb: 0.5 }}
                    >
                      Alasan pengajuan
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.8rem",
                        color: C.ink,
                        lineHeight: 1.65,
                        whiteSpace: "pre-line",
                      }}
                    >
                      {detail.reason}
                    </Typography>
                  </Box>
                )}

                <Button
                  onClick={() => downloadDoc(detail)}
                  startIcon={<DocumentDownload size={15} variant="Linear" />}
                  sx={{ ...secondaryBtnSx, alignSelf: "flex-start" }}
                >
                  Unduh dokumen persetujuan
                </Button>

                {detail.status === "pending" && (
                  <Box sx={{ pt: 1.75, borderTop: `1px solid ${C.hairline}` }}>
                    <LabeledField label="Catatan penolakan (wajib jika ditolak)">
                      <TextField
                        fullWidth
                        size="small"
                        multiline
                        minRows={3}
                        placeholder="Mohon lengkapi kembali dokumen yang diperlukan."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        sx={inputSx}
                      />
                    </LabeledField>
                  </Box>
                )}
              </Stack>
            </Box>

            <Stack
              direction="row"
              spacing={1.25}
              sx={{
                px: 2.5,
                py: 2,
                borderTop: `1px solid ${C.line}`,
                justifyContent: "flex-end",
              }}
            >
              <Button onClick={() => setDetail(null)} sx={secondaryBtnSx}>
                Tutup
              </Button>
              {detail.status === "pending" ? (
                <>
                  <Button
                    onClick={() => review("reject")}
                    disabled={busy || !note.trim()}
                    startIcon={<CloseCircle size={15} variant="Linear" />}
                    sx={{
                      ...secondaryBtnSx,
                      color: C.rust,
                      borderColor: "rgba(198, 40, 40, 0.25)",
                      "&:hover": {
                        bgcolor: C.rustSoft,
                        borderColor: "rgba(198, 40, 40, 0.4)",
                      },
                    }}
                  >
                    Tolak
                  </Button>
                  <Button
                    onClick={() => review("approve")}
                    disabled={busy}
                    variant="contained"
                    startIcon={
                      <TickCircle size={15} variant="Linear" color="#FFFFFF" />
                    }
                    sx={primaryBtnSx}
                  >
                    Setujui
                  </Button>
                </>
              ) : canResend(detail) ? (
                <Button
                  onClick={() => resend(detail)}
                  variant="contained"
                  startIcon={
                    <Send2 size={15} variant="Linear" color="#FFFFFF" />
                  }
                  sx={primaryBtnSx}
                >
                  Kirim ulang email
                </Button>
              ) : null}
            </Stack>
          </Box>
        )}
      </Dialog>
    </Box>
  );
}
