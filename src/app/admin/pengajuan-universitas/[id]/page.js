"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Divider from "@mui/material/Divider";
import {
  ArrowLeft,
  DocumentText,
  TickCircle,
  CloseCircle,
} from "iconsax-react";
import { superAdminService, formatDate } from "@/services/services";
import { getToken } from "@/services/apiClient";
import { withToast } from "@/services/toastAction";
import CampusMap from "@/components/dashboard/CampusMap";
import {
  C,
  LabeledField,
  StatusDotBadge,
  SurfaceCard,
  inputSx,
  monoTextSx,
  primaryBtnSx,
  secondaryBtnSx,
} from "@/components/dashboard/PortalUI";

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

function Row({ label, value, mono = false }) {
  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{ justifyContent: "space-between", py: 1 }}
    >
      <Typography sx={{ fontSize: "0.78rem", color: C.meta, flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: "0.82rem",
          color: C.ink,
          textAlign: "right",
          wordBreak: "break-word",
          ...(mono ? monoTextSx : {}),
        }}
      >
        {value || "—"}
      </Typography>
    </Stack>
  );
}

export default function PengajuanDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [app, setApp] = useState(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    let alive = true;
    superAdminService
      .universityApplication(id)
      .then((res) => {
        const row = res?.data || res;
        if (!row) {
          if (alive) setError("Pengajuan tidak ditemukan.");
          return;
        }
        if (alive) setApp(row);
      })
      .catch(
        (e) => alive && setError(e.message || "Pengajuan tidak dapat dimuat."),
      );
    return () => {
      alive = false;
    };
  }, [id]);

  // The document endpoint takes the JWT via ?token=; the blob URL is revoked
  // when the page unmounts so the file does not linger in memory.
  useEffect(() => {
    if (!app) return;
    let url = "";
    let alive = true;
    const token = getToken();
    const base =
      process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
      "https://ruang-aman-backend.vercel.app";
    fetch(
      `${base}/api/superadmin/university-applications/${app.id}/document?token=${encodeURIComponent(token || "")}`,
    )
      .then((res) =>
        res.ok
          ? res.blob()
          : Promise.reject(new Error("Dokumen tidak dapat dimuat.")),
      )
      .then((blob) => {
        if (!alive) return;
        url = URL.createObjectURL(blob);
        setPreviewUrl(url);
      })
      .catch((e) => alive && setError((prev) => prev || e.message));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [app]);

  const review = async (decision) => {
    if (decision === "reject" && !note.trim()) {
      setError("Catatan penolakan wajib diisi.");
      return;
    }
    setBusy(true);
    const { ok, result } = await withToast(
      superAdminService.reviewApplication(app.id, {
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
    // SMTP failure keeps the decision; say so instead of claiming an email went out.
    if (updated?.notification_status === "failed") {
      setError(
        'Keputusan tersimpan, tetapi email pemberitahuan gagal dikirim. Gunakan "Kirim ulang email" di daftar pengajuan.',
      );
    }
    setApp((cur) => ({
      ...cur,
      ...(updated || {}),
      status: decision === "approve" ? "approved" : "rejected",
    }));
  };

  const hasPoint =
    app &&
    Number.isFinite(Number(app.latitude)) &&
    Number.isFinite(Number(app.longitude));

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
          gap: 1.5,
        }}
      >
        <Button
          component={Link}
          href="/admin/pengajuan-universitas"
          startIcon={<ArrowLeft size={15} variant="Linear" />}
          sx={secondaryBtnSx}
        >
          Kembali
        </Button>
        {app && (
          <StatusDotBadge
            label={STATUS_LABEL[app.status] || app.status}
            tone={STATUS_TONE[app.status] || "neutral"}
          />
        )}
      </Box>

      {error && (
        <Alert
          severity="info"
          sx={{ mb: 2, borderRadius: "8px", fontSize: "0.82rem" }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {!app && !error && (
        <Skeleton variant="rounded" height={420} sx={{ borderRadius: "8px" }} />
      )}

      {app && (
        <Stack spacing={2.5}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={2.5}
            sx={{ alignItems: "stretch" }}
          >
            {/* Identity and contact */}
            <SurfaceCard title="Data pengajuan" sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: "1rem",
                  fontWeight: 700,
                  color: C.ink,
                  mt: 0.25,
                  mb: 1.5,
                }}
              >
                {app.university_name}
              </Typography>
              <Divider sx={{ borderColor: C.hairline, mb: 1 }} />
              <Row
                label="Wilayah"
                value={[app.city, app.province].filter(Boolean).join(", ")}
              />
              <Row label="Pemegang akun" value={app.contact_name} />
              <Row label="Email" value={app.contact_email} />
              <Row label="Kontak" value={app.contact_phone} />
              <Row label="Diajukan" value={formatDate(app.created_at)} />
              <Row
                label="Ditinjau"
                value={
                  app.reviewed_at
                    ? formatDate(app.reviewed_at)
                    : "Belum ditinjau"
                }
              />
              <Row
                label="Domain email kampus"
                value={app.email_domain || "Tanpa pembatasan domain"}
              />
              {app.review_note && (
                <Row label="Catatan tinjauan" value={app.review_note} />
              )}
            </SurfaceCard>

            {/* Read-only campus point and reach */}
            <SurfaceCard
              title="Titik dan radius kampus"
              sx={{ flex: 1, minWidth: 0 }}
            >
              {hasPoint ? (
                <>
                  <CampusMap
                    latitude={app.latitude}
                    longitude={app.longitude}
                    radius={Number(app.radius) || 0}
                    height={300}
                  />
                  <Stack direction="row" spacing={3} sx={{ mt: 1.5 }}>
                    <Typography sx={{ ...monoTextSx, color: C.muted }}>
                      {Number(app.latitude).toFixed(5)},{" "}
                      {Number(app.longitude).toFixed(5)}
                    </Typography>
                    <Typography sx={{ fontSize: "0.8rem", color: C.muted }}>
                      Radius {app.radius ?? "—"} m
                    </Typography>
                  </Stack>
                </>
              ) : (
                <Typography sx={{ fontSize: "0.82rem", color: C.meta }}>
                  Pengajuan ini belum menyertakan titik lokasi.
                </Typography>
              )}
            </SurfaceCard>
          </Stack>

          {app.reason && (
            <SurfaceCard title="Alasan pengajuan">
              <Typography
                sx={{
                  fontSize: "0.84rem",
                  color: C.ink,
                  lineHeight: 1.7,
                  whiteSpace: "pre-line",
                }}
              >
                {app.reason}
              </Typography>
            </SurfaceCard>
          )}

          <SurfaceCard title="Dokumen persetujuan">
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center", mb: 1.5 }}
            >
              <DocumentText size={16} variant="Linear" color={C.plum} />
              <Typography sx={{ fontSize: "0.82rem", color: C.ink }}>
                {app.document_file_name || "Tanpa dokumen"}
              </Typography>
              {app.document_mime_type && (
                <Typography sx={{ fontSize: "0.72rem", color: C.meta }}>
                  · {app.document_mime_type}
                </Typography>
              )}
            </Stack>

            {previewUrl ? (
              app.document_mime_type?.startsWith("image/") ? (
                <Box
                  component="img"
                  src={previewUrl}
                  alt={`Dokumen ${app.university_name}`}
                  sx={{
                    width: "100%",
                    borderRadius: "8px",
                    border: `1px solid ${C.line}`,
                  }}
                />
              ) : (
                <Box
                  component="iframe"
                  src={previewUrl}
                  title={`Dokumen ${app.university_name}`}
                  sx={{
                    width: "100%",
                    height: 520,
                    border: `1px solid ${C.line}`,
                    borderRadius: "8px",
                  }}
                />
              )
            ) : (
              <Skeleton variant="rounded" height={320} />
            )}
          </SurfaceCard>

          {app.status === "pending" && (
            <SurfaceCard title="Keputusan tinjauan">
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
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ justifyContent: "flex-end", mt: 2 }}
              >
                <Button
                  onClick={() => review("reject")}
                  disabled={busy}
                  startIcon={<CloseCircle size={15} variant="Linear" />}
                  sx={{
                    ...secondaryBtnSx,
                    color: C.rust,
                    borderColor: C.rustBorder,
                  }}
                >
                  Tolak
                </Button>
                <Button
                  onClick={() => review("approve")}
                  disabled={busy}
                  startIcon={<TickCircle size={15} variant="Linear" />}
                  sx={primaryBtnSx}
                >
                  {busy ? "Menyimpan…" : "Setujui"}
                </Button>
              </Stack>
            </SurfaceCard>
          )}
        </Stack>
      )}
    </Box>
  );
}
