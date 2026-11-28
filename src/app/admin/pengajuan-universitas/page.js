"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Divider from "@mui/material/Divider";
import {
  Building4,
  SearchNormal1,
  RefreshCircle,
} from "iconsax-react";
import { superAdminService, formatDate, listRows, listMeta } from "@/services/services";
import { withToast } from "@/services/toastAction";
import { FilterSelect } from "@/components/dashboard/FilterSelect";
import TablePager from "@/components/dashboard/TablePager";
import {
  C,
  EmptyState,
  StatusDotBadge,
  SurfaceCard,
  inputSx,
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
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const load = () => {
    superAdminService
      .universityApplications({ page, limit: 20 })
      .then((data) => {
        setRows(listRows(data));
        setMeta(listMeta(data));
      })
      .catch((e) => {
        setRows([]);
        setError(e.message || "Gagal memuat pengajuan universitas.");
      });
  };

  useEffect(() => {
    load();
  }, [page]);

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
                          "Lokasi belum diisi"}
                        {row.contact_email ? ` · ${row.contact_email}` : ""}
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
                      component={Link}
                      href={`/admin/pengajuan-universitas/${row.id}`}
                      size="small"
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
                  {formatDate(row.created_at)}
                  {row.review_note ? ` · catatan: ${row.review_note}` : ""}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}
        <TablePager
          page={meta.page}
          totalPages={meta.totalPages}
          totalItems={meta.totalItems}
          onChange={setPage}
          unit="pengajuan"
        />
      </SurfaceCard>

    </Box>
  );
}
