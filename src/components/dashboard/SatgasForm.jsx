"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Autocomplete from "@mui/material/Autocomplete";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import { ArrowLeft, Eye, EyeSlash } from "iconsax-react";
import { campusAdminService } from "@/services/services";
import { withToast } from "@/services/toastAction";
import {
  C,
  LabeledField,
  SurfaceCard,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
} from "@/components/dashboard/PortalUI";

const EMPTY = {
  username: "",
  password: "",
  display_name: "",
  email: "",
  phone: "",
  unit: "",
  location_id: "",
};

// Two-column grid, full width. Every field is required except the password
// when editing. "Unit / fakultas" is driven by the campus location list, and
// the chosen location is sent as `location_id`.
export default function SatgasForm() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const isEdit = Boolean(id);

  const [form, setForm] = useState(isEdit ? null : EMPTY);
  const [areas, setAreas] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    campusAdminService
      .satgas({ limit: 100 })
      .then((data) => {
        if (!isEdit) return;
        const list = Array.isArray(data) ? data : data?.data || [];
        const row = list.find((u) => String(u.id || u.user_id) === String(id));
        if (!row) {
          setError("Akun Satgas tidak ditemukan.");
          setForm(EMPTY);
          return;
        }
        setForm({
          ...EMPTY,
          ...row,
          password: "",
          location_id: row.location_id || "",
          unit: row.unit || "",
        });
      })
      .catch((e) => {
        if (!isEdit) return;
        setError(e.message || "Gagal memuat akun.");
        setForm(EMPTY);
      });
  }, [id, isEdit]);

  // Campus points feed the unit/faculty picker.
  useEffect(() => {
    campusAdminService
      .locations({ limit: 100 })
      .then((data) => setAreas(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setAreas([]));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const missing = [
      ["username", form.username],
      ["nama tampilan", form.display_name],
      ["email", form.email],
      ["telepon", form.phone],
      ["unit / fakultas", form.unit],
      ["lokasi", form.location_id],
    ].find(([key, value]) =>
      key === "username" && isEdit ? false : !String(value || "").trim(),
    );
    if (missing) return setError(`Isian ${missing[0]} wajib diisi.`);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim()))
      return setError("Masukkan alamat email yang valid.");
    if (!isEdit) {
      if (form.username.trim().length < 3)
        return setError("Username minimal 3 karakter.");
      if (form.password.length < 6)
        return setError("Kata sandi minimal 6 karakter.");
    }

    // Penugasan memakai location_id; `unit` tidak lagi dipakai backend.
    const body = {
      display_name: form.display_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      location_id: form.location_id,
    };
    setBusy(true);
    const call = isEdit
      ? campusAdminService.updateSatgas(id, body)
      : campusAdminService.createSatgas({
          ...body,
          username: form.username.trim(),
          password: form.password,
        });
    const { ok } = await withToast(call, {
      loading: "Menyimpan…",
      success: isEdit ? "Akun Satgas diperbarui." : "Akun Satgas ditambahkan.",
    });
    setBusy(false);
    if (ok) router.push("/admin-universitas/satgas");
  };

  if (!form) return <SurfaceCard>Memuat…</SurfaceCard>;

  return (
    <Box>
      <SurfaceCard>
        <Box component="form" onSubmit={submit} sx={{ width: "100%" }}>
          <Stack spacing={2.25}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                gap: 2,
              }}
            >
              {!isEdit && (
                <>
                  <LabeledField label="Username">
                    <TextField
                      fullWidth
                      required
                      placeholder="satgas_kampus"
                      value={form.username}
                      onChange={set("username")}
                      sx={inputSx}
                    />
                  </LabeledField>
                  <LabeledField label="Kata sandi awal">
                    <TextField
                      fullWidth
                      required
                      type={showPassword ? "text" : "password"}
                      placeholder="Minimal 6 karakter"
                      value={form.password}
                      onChange={set("password")}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                size="small"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={
                                  showPassword
                                    ? "Sembunyikan kata sandi"
                                    : "Tampilkan kata sandi"
                                }
                                sx={{ color: C.meta }}
                              >
                                {showPassword ? (
                                  <EyeSlash size={18} variant="Linear" />
                                ) : (
                                  <Eye size={18} variant="Linear" />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                      sx={inputSx}
                    />
                  </LabeledField>
                </>
              )}
              <LabeledField label="Nama tampilan">
                <TextField
                  fullWidth
                  required
                  placeholder="Nama lengkap petugas"
                  value={form.display_name}
                  onChange={set("display_name")}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Email">
                <TextField
                  fullWidth
                  required
                  type="email"
                  placeholder="nama@kampus.ac.id"
                  value={form.email}
                  onChange={set("email")}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Telepon / WhatsApp">
                <TextField
                  fullWidth
                  required
                  placeholder="08xxxxxxxxxx"
                  value={form.phone}
                  onChange={set("phone")}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Unit / fakultas">
                <Autocomplete
                  options={areas}
                  getOptionLabel={(a) => a.name || ""}
                  isOptionEqualToValue={(o, v) => o.id === v.id}
                  value={areas.find((a) => a.id === form.location_id) || null}
                  onChange={(_, val) =>
                    setForm((f) => ({
                      ...f,
                      location_id: val?.id || "",
                      unit: val?.name || f.unit,
                    }))
                  }
                  noOptionsText="Belum ada lokasi kampus"
                  sx={{
                    "& .MuiOutlinedInput-root":
                      inputSx["& .MuiOutlinedInput-root"],
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      required={!form.location_id}
                      placeholder="Pilih unit atau fakultas"
                      slotProps={{
                        ...params.slotProps,
                        htmlInput: {
                          ...params.slotProps.htmlInput,
                          "aria-label": "Unit atau fakultas",
                        },
                      }}
                    />
                  )}
                />
              </LabeledField>
            </Box>

            {error && (
              <Typography sx={{ fontSize: "0.82rem", color: C.rust }}>
                {error}
              </Typography>
            )}

            <Stack
              direction="row"
              spacing={1.25}
              sx={{ justifyContent: "flex-end" }}
            >
              <Button
                component={Link}
                href="/admin-universitas/satgas"
                startIcon={<ArrowLeft size={15} variant="Linear" />}
                sx={secondaryBtnSx}
              >
                Kembali
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={busy}
                sx={primaryBtnSx}
              >
                {busy ? "Menyimpan…" : "Simpan"}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </SurfaceCard>
    </Box>
  );
}
