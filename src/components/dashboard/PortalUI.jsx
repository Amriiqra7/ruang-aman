import { cloneElement, isValidElement, useId } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

// Visual tokens for the internal portals (Admin & Satgas). See
// spesifikasi_redesign_portal_admin_satgas.md §2.
export const C = {
  canvas: "#FBF8FD",
  surface: "#FFFFFF",
  subtle: "#F6F4FA",
  line: "#E8E5F0",
  hairline: "#F0EDF6",
  strongLine: "#C8C4D6",
  ink: "#292738",
  muted: "#575366",
  meta: "#78748A",
  plum: "#514B7D",
  plumHover: "#403B66",
  plumSoft: "rgba(81, 75, 125, 0.08)",
  rust: "#C62828",
  rustSoft: "#FEF2F2",
  rustBorder: "rgba(198, 40, 40, 0.18)",
  danger: "#C62828",
  emerald: "#15803D",
  emeraldSoft: "#F0FDF4",
  emeraldBorder: "rgba(21, 128, 61, 0.18)",
  amber: "#B45309",
  amberSoft: "#FFFBEB",
  amberBorder: "rgba(180, 83, 9, 0.18)",
  blue: "#3F6DB3",
  blueSoft: "#E8EFFA",
  blueBorder: "rgba(63, 109, 179, 0.18)",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
};

// One control style for TextField, Select and Autocomplete.
//
// The selector has to be written twice: a TextField applies `sx` to its
// FormControl, so the input root is a *descendant*; a Select applies `sx` to
// the input root itself. Only the descendant form was present, so every
// `FilterSelect` lost its border and height.
const inputRootSx = {
  borderRadius: "6px",
  fontSize: "0.84rem",
  bgcolor: "#FFFFFF",
  "& fieldset": { borderColor: C.line },
  "&:hover fieldset": { borderColor: C.line },
  "&.Mui-focused fieldset": { borderColor: C.plum },
  // A small control is 40px in MUI; pin every variant to the same 44px row.
  "&.MuiInputBase-sizeSmall": { height: 44 },
  "&:not(.MuiInputBase-multiline)": { height: 44 },
};

export const inputSx = {
  "& .MuiOutlinedInput-root": inputRootSx,
  "&.MuiOutlinedInput-root": inputRootSx,
};

export const primaryBtnSx = {
  bgcolor: C.plum,
  color: "#FFFFFF",
  boxShadow: "none",
  textTransform: "none",
  borderRadius: "6px",
  fontSize: "0.84rem",
  fontWeight: 600,
  px: 2,
  py: 0.9,
  "&:hover": { bgcolor: C.plumHover, boxShadow: "none" },
};

export const secondaryBtnSx = {
  bgcolor: C.surface,
  color: C.ink,
  border: `1px solid ${C.line}`,
  boxShadow: "none",
  textTransform: "none",
  borderRadius: "6px",
  fontSize: "0.84rem",
  fontWeight: 600,
  px: 2,
  py: 0.9,
  "&:hover": { bgcolor: C.subtle, borderColor: C.line },
};

export const tableHeadCellSx = {
  fontSize: "0.72rem",
  fontWeight: 600,
  color: C.meta,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  py: 1.4,
  px: 2,
  bgcolor: C.canvas,
  borderBottom: `1px solid ${C.line}`,
  whiteSpace: "nowrap",
};

export const tableBodyCellSx = {
  fontSize: "0.84rem",
  color: C.ink,
  py: 1.5,
  px: 2,
  borderBottom: `1px solid ${C.hairline}`,
};

export const statusTone = (status) =>
  ({
    Diterima: "neutral",
    Ditinjau: "warning",
    "Dalam Pendampingan": "info",
    Selesai: "success",
  })[status] || "neutral";

export const priorityTone = (priority) =>
  priority === "Darurat / Kritis" || priority === "Kritis"
    ? "danger"
    : priority === "Tinggi"
      ? "warning"
      : "neutral";

// carry the same line under the breadcrumb leave it out.
export function PageHeader({ title, action }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: "space-between",
        gap: 2,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        {title && (
          <Typography
            component="h1"
            sx={{
              fontSize: "1.35rem",
              fontWeight: 700,
              color: C.ink,
              letterSpacing: "-0.02em",
              lineHeight: 1.25,
            }}
          >
            {title}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Box>
  );
}

export function MetricStrip({ items = [] }) {
  const cols = Math.min(items.length, 5);
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, 1fr)",
          lg: `repeat(${cols}, 1fr)`,
        },
        bgcolor: C.surface,
        border: `1px solid ${C.line}`,
        borderRadius: "8px",
        overflow: "hidden",
        mb: 3,
      }}
    >
      {items.map((item, idx) => (
        <Box
          key={item.label}
          sx={{
            px: 2.5,
            py: 2,
            borderRight: {
              lg: idx < items.length - 1 ? `1px solid ${C.hairline}` : "none",
            },
            borderBottom: {
              xs: idx < items.length - 1 ? `1px solid ${C.hairline}` : "none",
              lg: "none",
            },
          }}
        >
          <Typography
            sx={{
              fontSize: "0.75rem",
              fontWeight: 500,
              color: "#6B687A",
              mb: 0.5,
            }}
          >
            {item.label}
          </Typography>
          <Typography
            sx={{
              fontSize: "1.5rem",
              fontWeight: 700,
              color: item.tone || C.ink,
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {item.value}
          </Typography>
          {item.helper && (
            <Typography sx={{ fontSize: "0.72rem", color: "#8A869B", mt: 0.4 }}>
              {item.helper}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}

export function SurfaceCard({
  title,
  action,
  noPadding = false,
  sx,
  children,
}) {
  return (
    <Box
      sx={{
        bgcolor: C.surface,
        border: `1px solid ${C.line}`,
        borderRadius: "8px",
        overflow: "hidden",
        ...sx,
      }}
    >
      {(title || action) && (
        <Box
          sx={{
            px: 2.5,
            py: 1.75,
            borderBottom: `1px solid ${C.hairline}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            minHeight: 52,
          }}
        >
          <Typography
            sx={{ fontSize: "0.92rem", fontWeight: 600, color: C.ink }}
          >
            {title}
          </Typography>
          {action}
        </Box>
      )}
      <Box sx={{ p: noPadding ? 0 : 2.5 }}>{children}</Box>
    </Box>
  );
}

// Soft mint pill with darker text, matching the status chip in the design:
// generous horizontal padding, no border, no dot.
const STATUS_MAP = {
  neutral: { text: "#6B6780", bg: "#F2F1F5" },
  info: { text: "#3B3560", bg: "#EAE7F1" },
  success: { text: "#22744F", bg: "#E4F4EA" },
  warning: { text: "#8A5A08", bg: "#FBF1DD" },
  danger: { text: "#A32D21", bg: "#FCE9E6" },
};

// Pill badge: the tint carries the grouping, the label carries the state.
export function StatusDotBadge({ label, tone = "neutral" }) {
  const colors = STATUS_MAP[tone] || STATUS_MAP.neutral;
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        px: 1.5,
        py: 0.5,
        minHeight: 24,
        borderRadius: 99,
        bgcolor: colors.bg,
        color: colors.text,
        border: "1px solid transparent",
        fontSize: "0.72rem",
        fontWeight: 600,
        lineHeight: 1.35,
        letterSpacing: "0.01em",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </Box>
  );
}

// Label sits above the field so TextField's own floating label is not used.
export function FieldLabel({ children, htmlFor, required = false, sx }) {
  return (
    <Typography
      component="label"
      htmlFor={htmlFor}
      sx={{
        display: "block",
        fontSize: "0.78rem",
        fontWeight: 600,
        color: C.ink,
        mb: 0.75,
        ...sx,
      }}
    >
      {children}
      {required && (
        <Box component="span" sx={{ color: C.rust, ml: 0.25 }}>
          *
        </Box>
      )}
    </Typography>
  );
}

// Wraps a control in <FieldLabel> + the control, keeping the id association.
// The control keeps its own `required` (native validation); only the floating
// label is dropped.
export function LabeledField({ label, hint, children, sx }) {
  const id = useId();
  const control = isValidElement(children)
    ? cloneElement(children, {
        id: children.props.id || id,
        label: undefined,
        "aria-label":
          children.props["aria-label"] ||
          (typeof label === "string" ? label : undefined),
      })
    : children;
  return (
    <Box sx={sx}>
      <FieldLabel htmlFor={id} required={control?.props?.required}>
        {label}
      </FieldLabel>
      {control}
      {hint && (
        <Typography sx={{ fontSize: "0.72rem", color: C.meta, mt: 0.6 }}>
          {hint}
        </Typography>
      )}
    </Box>
  );
}

// Table action buttons: tinted icon buttons instead of gray.
export const actionIconSx = (color, soft) => ({
  color,
  bgcolor: soft,
  borderRadius: "6px",
  "&:hover": { color, bgcolor: soft, filter: "brightness(0.96)" },
});

export function EmptyState({ title, description, action }) {
  return (
    <Box sx={{ px: 3, py: 6, textAlign: "center" }}>
      <Typography sx={{ fontSize: "0.86rem", fontWeight: 600, color: C.muted }}>
        {title}
      </Typography>
      {description && (
        <Typography
          sx={{
            fontSize: "0.8rem",
            color: C.meta,
            mt: 0.5,
            maxWidth: 380,
            mx: "auto",
          }}
        >
          {description}
        </Typography>
      )}
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  );
}

export const monoTextSx = {
  fontFamily: C.mono,
  fontSize: "0.8rem",
  fontWeight: 600,
  letterSpacing: "0.01em",
};
