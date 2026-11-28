'use client';

import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { TextBold, TextItalic, TextUnderline, TextalignLeft, TextalignCenter, TextalignRight, RowVertical, Link2, RotateLeft, RotateRight } from 'iconsax-react';
import { C } from '@/components/dashboard/PortalUI';

// A contentEditable rich text field driven by document.execCommand.
//
// ponytail: execCommand is deprecated but still supported by every browser we
// target, and it is the whole editor in ~100 lines with no dependency. The
// ceiling is real: no table support, no paste sanitising beyond the browser's
// own. If the editor needs to grow past headings/lists/links, move to TipTap
// or Lexical rather than adding more commands here.

const BLOCKS = [
  { value: 'p', label: 'Paragraf' },
  { value: 'h2', label: 'Judul besar' },
  { value: 'h3', label: 'Judul kecil' },
  { value: 'blockquote', label: 'Kutipan' },
];

const FONT_SIZES = [
  { value: '2', label: 'Kecil' },
  { value: '3', label: 'Normal' },
  { value: '5', label: 'Besar' },
  { value: '6', label: 'Sangat besar' },
];

const COLORS = ['#252538', '#514B7D', '#3F6DB3', '#27765C', '#B45309', '#C62828'];

function ToolButton({ title, onClick, active, children }) {
  return (
    <Tooltip title={title}>
      <IconButton
        size="small"
        // mousedown is prevented so the selection survives the click.
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClick}
        aria-label={title}
        aria-pressed={active || undefined}
        sx={{
          color: active ? C.plum : C.muted,
          bgcolor: active ? C.plumSoft : 'transparent',
          borderRadius: '6px',
          '&:hover': { bgcolor: C.subtle, color: C.ink },
        }}
      >
        {children}
      </IconButton>
    </Tooltip>
  );
}

export default function RichTextEditor({ value, onChange, placeholder = 'Tulis isi artikel…' }) {
  const ref = useRef(null);
  // The DOM is the source of truth while typing. Re-syncing innerHTML on every
  // keystroke would move the caret, so it is only written when the incoming
  // value differs from what the editor already holds (load, reset, undo).
  useEffect(() => {
    if (!ref.current) return;
    if (ref.current.innerHTML !== (value || '')) ref.current.innerHTML = value || '';
  }, [value]);

  const emit = () => onChange?.(ref.current?.innerHTML || '');
  const run = (command, arg) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  const toolbar = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 0.25,
        px: 1,
        py: 0.75,
        borderBottom: `1px solid ${C.line}`,
        bgcolor: C.subtle,
        borderRadius: '8px 8px 0 0',
      }}
    >
      <Select
        size="small"
        defaultValue="p"
        onChange={(e) => run('formatBlock', e.target.value)}
        aria-label="Gaya paragraf"
        sx={{ height: 30, fontSize: '0.78rem', bgcolor: C.surface, mr: 0.5, minWidth: 116 }}
      >
        {BLOCKS.map((b) => (
          <MenuItem key={b.value} value={b.value} sx={{ fontSize: '0.82rem' }}>
            {b.label}
          </MenuItem>
        ))}
      </Select>

      <ToolButton title="Tebal" onClick={() => run('bold')}>
        <TextBold size={16} variant="Linear" />
      </ToolButton>
      <ToolButton title="Miring" onClick={() => run('italic')}>
        <TextItalic size={16} variant="Linear" />
      </ToolButton>
      <ToolButton title="Garis bawah" onClick={() => run('underline')}>
        <TextUnderline size={16} variant="Linear" />
      </ToolButton>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: C.line }} />

      <Select
        size="small"
        defaultValue="3"
        onChange={(e) => run('fontSize', e.target.value)}
        aria-label="Ukuran huruf"
        sx={{ height: 30, fontSize: '0.78rem', bgcolor: C.surface, minWidth: 96 }}
      >
        {FONT_SIZES.map((f) => (
          <MenuItem key={f.value} value={f.value} sx={{ fontSize: '0.82rem' }}>
            {f.label}
          </MenuItem>
        ))}
      </Select>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, ml: 0.5 }}>
        {COLORS.map((color) => (
          <Box
            key={color}
            component="button"
            type="button"
            aria-label={`Warna teks ${color}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => run('foreColor', color)}
            sx={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              bgcolor: color,
              border: `1px solid ${C.line}`,
              cursor: 'pointer',
              p: 0,
            }}
          />
        ))}
      </Box>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: C.line }} />

      <ToolButton title="Rata kiri" onClick={() => run('justifyLeft')}>
        <TextalignLeft size={16} variant="Linear" />
      </ToolButton>
      <ToolButton title="Rata tengah" onClick={() => run('justifyCenter')}>
        <TextalignCenter size={16} variant="Linear" />
      </ToolButton>
      <ToolButton title="Rata kanan" onClick={() => run('justifyRight')}>
        <TextalignRight size={16} variant="Linear" />
      </ToolButton>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: C.line }} />

      <ToolButton title="Daftar berpoin" onClick={() => run('insertUnorderedList')}>
        <RowVertical size={16} variant="Linear" />
      </ToolButton>
      <ToolButton
        title="Tautan"
        onClick={() => {
          const url = window.prompt('Alamat tautan (https://…)');
          if (url) run('createLink', url);
        }}
      >
        <Link2 size={16} variant="Linear" />
      </ToolButton>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: C.line }} />

      <ToolButton title="Batalkan" onClick={() => run('undo')}>
        <RotateLeft size={16} variant="Linear" />
      </ToolButton>
      <ToolButton title="Ulangi" onClick={() => run('redo')}>
        <RotateRight size={16} variant="Linear" />
      </ToolButton>
    </Box>
  );

  return (
    <Box sx={{ border: `1px solid ${C.line}`, borderRadius: '8px', overflow: 'hidden' }}>
      {toolbar}
      <Box sx={{ position: 'relative' }}>
        {(!value || value === '<br>') && (
          <Typography
            aria-hidden
            sx={{
              position: 'absolute',
              top: 14,
              left: 15,
              fontSize: '0.9rem',
              color: C.meta,
              pointerEvents: 'none',
            }}
          >
            {placeholder}
          </Typography>
        )}
        <Box
          ref={ref}
          component="div"
          contentEditable
          role="textbox"
          aria-multiline="true"
          aria-label="Isi artikel"
          onInput={emit}
          onBlur={emit}
          suppressContentEditableWarning
          sx={{
            minHeight: 320,
            px: 2,
            py: 1.5,
            fontSize: '0.9rem',
            lineHeight: 1.75,
            color: C.ink,
            outline: 'none',
            overflowWrap: 'anywhere',
            '& h2': { fontSize: '1.25rem', fontWeight: 700, mt: 2, mb: 1 },
            '& h3': { fontSize: '1.05rem', fontWeight: 700, mt: 1.75, mb: 0.75 },
            '& p': { my: 0.75 },
            '& blockquote': {
              borderLeft: `3px solid ${C.plum}`,
              pl: 1.5,
              my: 1,
              color: C.muted,
            },
            '& ul': { pl: 3, my: 1 },
            '& a': { color: C.plum, textDecoration: 'underline' },
          }}
        />
      </Box>
    </Box>
  );
}
