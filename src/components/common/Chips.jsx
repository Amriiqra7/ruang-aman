'use client';

import Chip from '@mui/material/Chip';
import {
  Danger,
  Warning2,
  Clock,
  ShieldSecurity,
  DocumentText,
  Eye,
  TickCircle,
} from 'iconsax-react';

const PRIORITY_CONFIG = {
  'Darurat / Kritis': {
    color: 'error',
    icon: <Danger size={14} variant="Bold" />,
    bg: '#FDF0ED',
    textColor: '#C84B31',
  },
  Kritis: {
    color: 'error',
    icon: <Danger size={14} variant="Bold" />,
    bg: '#FDF0ED',
    textColor: '#C84B31',
  },
  Tinggi: {
    color: 'warning',
    icon: <Warning2 size={14} variant="Bold" />,
    bg: '#FFFBF3',
    textColor: '#B98726',
  },
  Sedang: {
    color: 'info',
    icon: <Clock size={14} variant="Linear" />,
    bg: '#EDEAF7',
    textColor: '#514B7D',
  },
  Standar: {
    color: 'default',
    icon: <ShieldSecurity size={14} variant="Linear" />,
    bg: '#F0EDF5',
    textColor: '#626477',
  },
};

const STATUS_CONFIG = {
  Diterima: {
    color: '#3F6DB3',
    bg: '#E8EFFA',
    icon: <DocumentText size={14} variant="Linear" />,
  },
  Ditinjau: {
    color: '#9A6A12',
    bg: '#FBF1DD',
    icon: <Eye size={14} variant="Linear" />,
  },
  'Dalam Pendampingan': {
    color: '#514B7D',
    bg: '#EDEAF7',
    icon: <Clock size={14} variant="Linear" />,
  },
  Selesai: {
    color: '#305F4E',
    bg: '#EBF4F0',
    icon: <TickCircle size={14} variant="Bold" />,
  },
};

export function PriorityChip({ value }) {
  const cfg = PRIORITY_CONFIG[value] || PRIORITY_CONFIG['Standar'];
  return (
    <Chip
      icon={cfg.icon}
      label={value || 'Standar'}
      size="small"
      sx={{
        height: 24,
        fontSize: 11.5,
        fontWeight: 700,
        bgcolor: cfg.bg,
        color: cfg.textColor,
        border: `1px solid ${cfg.textColor}22`,
        '& .MuiChip-icon': {
          color: cfg.textColor,
          ml: '6px',
          mr: '-4px',
        },
      }}
    />
  );
}

export function StatusChip({ value }) {
  const cfg = STATUS_CONFIG[value] || {
    color: '#5F5B70',
    bg: '#EFEDF2',
    icon: <DocumentText size={14} variant="Linear" />,
  };
  return (
    <Chip
      icon={cfg.icon}
      label={value || 'Diterima'}
      size="small"
      sx={{
        height: 24,
        fontSize: 11.5,
        fontWeight: 700,
        bgcolor: cfg.bg,
        color: cfg.color,
        border: `1px solid ${cfg.color}22`,
        '& .MuiChip-icon': {
          color: cfg.color,
          ml: '6px',
          mr: '-4px',
        },
        '& .MuiChip-label': { px: 1 },
      }}
    />
  );
}
