"use client";

import { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";
import { People, DocumentText, Warning2, Chart2 } from "iconsax-react";
import { superAdminService, campusAdminService } from "@/services/services";
import { useAuth } from "@/context/AuthContext";
import { FilterSelect } from "@/components/dashboard/FilterSelect";
import { C, SurfaceCard } from "@/components/dashboard/PortalUI";

// Every figure on this page comes from GET /api/superadmin/stats; nothing else
// is fetched, so the numbers can never disagree with each other.
function StatCard({
  icon: Icon,
  label,
  value,
  helper,
  tone = C.plum,
  soft = C.plumSoft,
}) {
  return (
    <Box
      sx={{
        bgcolor: C.surface,
        border: `1px solid ${C.line}`,
        borderRadius: "10px",
        p: 2.25,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        minHeight: 128,
      }}
    >
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: "8px",
          bgcolor: soft,
          color: tone,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Icon size={17} variant="Linear" color="currentColor" />
      </Box>
      <Box>
        <Typography
          sx={{
            fontSize: "1.6rem",
            fontWeight: 700,
            color: C.ink,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value ?? "—"}
        </Typography>
        <Typography
          sx={{ fontSize: "0.78rem", fontWeight: 600, color: C.muted, mt: 0.5 }}
        >
          {label}
        </Typography>
        {helper && (
          <Typography sx={{ fontSize: "0.72rem", color: C.meta, mt: 0.25 }}>
            {helper}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

// One distribution as a column chart; the tallest column sets the scale so
// small counts stay visible.
function BarChart({ title, data, tone = C.plum }) {
  const entries = Object.entries(data || {}).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...entries.map(([, n]) => Number(n) || 0));

  return (
    <SurfaceCard title={title} sx={{ minWidth: 0 }}>
      {entries.length === 0 ? (
        <Typography sx={{ fontSize: "0.82rem", color: C.meta }}>
          Belum ada data.
        </Typography>
      ) : (
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            pt: 1,
            alignItems: "stretch",
            justifyContent: "space-around",
            flexWrap: "wrap",
            rowGap: 2,
          }}
        >
          {entries.map(([label, count]) => {
            const n = Number(count) || 0;
            return (
              <Box
                key={label}
                sx={{
                  flex: "1 1 0",
                  minWidth: 0,
                  maxWidth: 124,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box
                  sx={{
                    height: 150,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: C.ink,
                      mb: 0.5,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {n}
                  </Typography>
                  <Box
                    sx={{
                      width: "100%",
                      height: `${(n / max) * 132}px`,
                      minHeight: n > 0 ? 4 : 0,
                      bgcolor: tone,
                      borderRadius: "4px 4px 0 0",
                    }}
                  />
                </Box>
                <Typography
                  title={label}
                  sx={{
                    mt: 1,
                    minHeight: "2.7em",
                    fontSize: "0.68rem",
                    color: C.muted,
                    textAlign: "center",
                    lineHeight: 1.3,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {label}
                </Typography>
              </Box>
            );
          })}
        </Stack>
      )}
    </SurfaceCard>
  );
}

export default function AdminDashboardPage() {
  const { user, ready } = useAuth();
  const [rawStats, setRawStats] = useState(null);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);
  const [universityFilter, setUniversityFilter] = useState("");

  useEffect(() => setMounted(true), []);

  // A campus Admin has no per-campus list — that is a Super Admin view — so
  // its figures come from the campus stats endpoint, scoped by the JWT.
  const isCampusAdmin = user?.role === "admin";

  useEffect(() => {
    let cancelled = false;
    const call = isCampusAdmin
      ? campusAdminService.stats()
      : superAdminService.stats();
    call
      .then((res) => !cancelled && setRawStats(res?.data || res))
      .catch(
        (e) => !cancelled && setError(e.message || "Gagal memuat statistik."),
      );
    return () => {
      cancelled = true;
    };
  }, [isCampusAdmin]);

  // One request carries both the global totals and per-campus breakdown, so
  // the campus filter swaps the visible figures without another round trip.
  const perUniversity = rawStats?.per_university || [];
  const stats = useMemo(() => {
    if (!rawStats) return null;
    if (!universityFilter) return rawStats;
    const entry = perUniversity.find((e) => e.university_id === universityFilter);
    return entry?.stats || null;
  }, [rawStats, universityFilter, perUniversity]);

  const loading = rawStats === null && !error;
  const activeThreats = stats?.immediate_threat_count ?? 0;
  const greetName = user?.display_name || user?.username || "Admin";

  return (
    <Box>
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "12px",
          mb: 3,
          px: { xs: 3, md: 5 },
          py: { xs: 3, md: 4.5 },
          color: "#FFFFFF",
          background: `linear-gradient(115deg, ${C.plum} 0%, #6B62A3 55%, #8B82C4 100%)`,
        }}
      >
        {/* Decorative arcs, purely visual. */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            width: 460,
            height: 460,
            right: -80,
            top: -220,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.22)",
            boxShadow: "0 0 0 120px rgba(255,255,255,0.05)",
            pointerEvents: "none",
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            width: 620,
            height: 620,
            right: -220,
            top: -300,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.14)",
            pointerEvents: "none",
          }}
        />
        <Box sx={{ position: "relative" }}>
          <Typography
            component="h2"
            sx={{
              fontFamily: "var(--font-plus-jakarta), sans-serif",
              fontSize: { xs: "1.6rem", md: "2.2rem" },
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
              color: "#FFFFFF",
            }}
          >
            Halo{mounted && ready && user ? `, ${greetName}` : ""}
          </Typography>
          <Typography
            sx={{
              mt: 1,
              fontSize: { xs: "0.85rem", md: "1rem" },
              color: "rgba(255, 255, 255, 0.88)",
            }}
          >
            Dashboard siap membantu Anda mengelola semua yang dibutuhkan.
          </Typography>
        </Box>
      </Box>
      {error && (
        <Alert
          severity="info"
          sx={{ mb: 3, borderRadius: "8px", fontSize: "0.82rem" }}
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Skeleton variant="rounded" height={420} sx={{ borderRadius: "8px" }} />
      ) : (
        <>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.25}
            sx={{
              alignItems: { sm: "center" },
              justifyContent: "space-between",
              mb: 2,
              // Only a Super Admin can switch campus.
              display: isCampusAdmin ? "none" : "flex",
            }}
          >
            <Typography sx={{ fontSize: "0.82rem", color: C.muted }}>
              {universityFilter
                ? `Statistik ${perUniversity.find((e) => e.university_id === universityFilter)?.university?.name || "kampus terpilih"}`
                : "Statistik seluruh kampus"}
            </Typography>
            <FilterSelect
              value={universityFilter}
              onChange={setUniversityFilter}
              label="Universitas"
              placeholder="Semua universitas"
              minWidth={220}
              options={[
                { value: "", label: "Semua universitas" },
                ...perUniversity.map((e) => ({
                  value: e.university_id,
                  label: e.university?.name || e.university_id,
                })),
              ]}
            />

          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(4, 1fr)",
              },
              gap: 2,
              mb: 3,
            }}
          >
            <StatCard
              icon={DocumentText}
              label="Total laporan"
              value={stats?.total_reports ?? 0}
              helper="Seluruh kampus"
            />
            <StatCard
              icon={Warning2}
              label="Ancaman segera"
              value={activeThreats}
              helper={
                activeThreats > 0
                  ? "Perlu tindak lanjut cepat"
                  : "Tidak ada laporan kritis"
              }
              tone={activeThreats > 0 ? C.rust : C.emerald}
              soft={activeThreats > 0 ? C.rustSoft : C.emeraldSoft}
            />
            <StatCard
              icon={People}
              label="Akun satgas"
              value={stats?.total_satgas_users ?? 0}
              helper="Petugas aktif"
            />
            <StatCard
              icon={Chart2}
              label="Kategori tercatat"
              value={Object.keys(stats?.category_distribution || {}).length}
              helper="Jenis kejadian berbeda"
            />
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, 1fr)",
                xl: "0.8fr 0.8fr 1.6fr",
              },
              gap: 3,
              alignItems: "stretch",
            }}
          >
            <BarChart
              title="Status laporan"
              data={stats?.status_distribution}
              tone={C.plum}
            />
            <BarChart
              title="Prioritas"
              data={stats?.priority_distribution}
              tone={C.amber}
            />
            <BarChart
              title="Kategori kejadian"
              data={stats?.category_distribution}
              tone={C.blue}
            />
          </Box>
        </>
      )}
    </Box>
  );
}
