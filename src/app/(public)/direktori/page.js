'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import { Call, Whatsapp } from 'iconsax-react';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { SearchNormal1, ArrowDown2, CloseCircle, ShieldSecurity, Map1 } from 'iconsax-react';
import { useAuth } from '@/context/AuthContext';
import { publicService, universityService } from '@/services/services';
import AreaRawanPanel from './AreaRawanPanel';
import { scheduleText } from '@/lib/directoryHours';
import { DEMO_DIRECTORY, withFallback } from '@/services/demoData';

// Categories come from the API; these only seed the filter when it is empty.
const FALLBACK_CATEGORIES = ['Konseling', 'Pendampingan Hukum', 'Satgas Kampus', 'Bantuan Psikologis'];

const CATEGORY_STYLE = {
  Konseling: { color: '#514B7D', bg: '#EAE7F1', pillBg: '#EAE7F1', pillColor: '#514B7D' },
  'Pendampingan Hukum': { color: '#875C4D', bg: '#F8E7E2', pillBg: '#F8E7E2', pillColor: '#875C4D' },
  'Bantuan Psikologis': { color: '#27765C', bg: '#E2EFE8', pillBg: '#E2EFE8', pillColor: '#27765C' },
  'Satgas Kampus': { color: '#514B7D', bg: '#EDEAF7', pillBg: '#EDEAF7', pillColor: '#514B7D' },
  'Hotline Darurat': { color: '#9A650E', bg: '#FBF1E2', pillBg: '#FBF1E2', pillColor: '#9A650E' },
  'Layanan Medis': { color: '#466B9D', bg: '#EAF0F8', pillBg: '#EAF0F8', pillColor: '#466B9D' },
  'Lembaga Bantuan': { color: '#57586A', bg: '#F2F1F5', pillBg: '#F2F1F5', pillColor: '#57586A' },
  // Values the admin form writes (backend contract).
  'Satgas PPKS': { color: '#514B7D', bg: '#EDEAF7', pillBg: '#EDEAF7', pillColor: '#514B7D' },
  'Konselor & Psikolog': { color: '#27765C', bg: '#E2EFE8', pillBg: '#E2EFE8', pillColor: '#27765C' },
  'Bantuan Hukum (LBH)': { color: '#875C4D', bg: '#F8E7E2', pillBg: '#F8E7E2', pillColor: '#875C4D' },
  'Rumah Aman': { color: '#466B9D', bg: '#EAF0F8', pillBg: '#EAF0F8', pillColor: '#466B9D' },
};

function HeartHandshakeIcon({ color = '#514B7D', size = 22 }) {
  return (
    <Box component="svg" width={size} height={size} viewBox="0 0 22 19" fill="none">
      <path
        d="M11.409 2.8239L8.586 5.5859C8.21106 5.96096 8.00043 6.46957 8.00043 6.9999C8.00043 7.53023 8.21106 8.03884 8.586 8.4139C8.96106 8.78884 9.46967 8.99947 10 8.99947C10.5303 8.99947 11.0389 8.78884 11.414 8.4139L13.124 6.7039C13.3478 6.48 13.6135 6.30239 13.906 6.18121C14.1985 6.06003 14.5119 5.99766 14.8285 5.99766C15.1451 5.99766 15.4585 6.06003 15.751 6.18121C16.0435 6.30239 16.3092 6.48 16.533 6.7039L18.414 8.5859C18.7889 8.96096 18.9996 9.46957 18.9996 9.9999C18.9996 10.5302 18.7889 11.0388 18.414 11.4139C20 9.8279 21 8.4999 21 6.4999C21 5.3871 20.6624 4.30048 20.0319 3.38356C19.4013 2.46664 18.5075 1.76256 17.4684 1.3643C16.4293 0.96604 15.2938 0.892344 14.212 1.15294C13.1301 1.41354 12.1528 1.99618 11.409 2.8239ZM18.414 11.4139C18.2168 11.6112 17.9826 11.7676 17.7249 11.8744C17.4672 11.9812 17.191 12.0361 16.912 12.0361C16.633 12.0361 16.3568 11.9812 16.0991 11.8744C15.8743 11.7813 15.6675 11.6504 15.4874 11.4875M11.409 2.8239C11.2981 2.92751 11.152 2.98522 11.0002 2.9854C10.8484 2.98559 10.7022 2.92823 10.591 2.8249C9.84728 1.99724 8.87002 1.41463 7.78826 1.154C6.7065 0.893373 5.57112 0.966986 4.53208 1.36512C3.49303 1.76325 2.59917 2.46718 1.96856 3.38395C1.33794 4.30071 1.00022 5.38719 1 6.4999C1 8.7999 2.5 10.4999 4 11.9999L9.535 17.3619C9.71804 17.5587 9.93886 17.7166 10.1843 17.8262C10.4297 17.9358 10.6947 17.9947 10.9635 17.9996C11.2322 18.0044 11.4991 17.9551 11.7484 17.8544C11.9976 17.7538 12.224 17.604 12.414 17.4139C12.6109 17.2167 12.767 16.9827 12.8733 16.7252C12.9797 16.4677 13.0342 16.1917 13.0339 15.9131C13.0335 15.6344 12.9782 15.3586 12.8712 15.1014C12.7783 14.8783 12.6481 14.6729 12.4864 14.4941M12.4864 14.4941C12.4617 14.4667 12.4362 14.44 12.41 14.4139C12.4348 14.4413 12.4603 14.4681 12.4864 14.4941ZM12.4864 14.4941C12.6638 14.6708 12.8712 14.8149 13.0993 14.9196C13.3609 15.0397 13.6443 15.1054 13.9321 15.1126C14.2199 15.1199 14.5062 15.0685 14.7735 14.9617C15.0409 14.8549 15.2837 14.6948 15.4873 14.4912C15.6909 14.2876 15.851 14.0448 15.9578 13.7774C16.0646 13.5101 16.116 13.2238 16.1087 12.936C16.1015 12.6482 16.0358 12.3648 15.9157 12.1032C15.8105 11.8739 15.6654 11.6655 15.4874 11.4875M15.4874 11.4875C15.4623 11.4624 15.4365 11.4378 15.41 11.4139C15.4352 11.4391 15.461 11.4637 15.4874 11.4875Z"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </Box>
  );
}

function WarningTriangleIcon({ color = '#9A650E', size = 22 }) {
  return (
    <Box component="svg" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3L2 21H22L12 3Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 9V14" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="17.5" r="1.2" fill={color} />
    </Box>
  );
}

function InfoCircleIcon({ color = '#466B9D', size = 16 }) {
  return (
    <Box component="svg" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.8" />
      <path d="M12 16V12" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="8" r="1.2" fill={color} />
    </Box>
  );
}

const contactBtnSx = {
  height: 36,
  borderRadius: '11px',
  bgcolor: '#514B7D',
  color: '#FFFFFF',
  fontSize: 11,
  fontWeight: 650,
  px: 1.5,
  textTransform: 'none',
  boxShadow: 'none',
  textDecoration: 'none',
  flex: { xs: 1, sm: 'none' },
  '&:hover': { bgcolor: '#3F3A64', boxShadow: 'none' },
};

const dialogContactSx = {
  bgcolor: '#514B7D',
  color: '#fff',
  borderRadius: '9px',
  textTransform: 'none',
  fontSize: 13,
  fontWeight: 650,
  px: 2.5,
  boxShadow: 'none',
  textDecoration: 'none',
  '&:hover': { bgcolor: '#3F3A64', boxShadow: 'none' },
};

// Every contact value is normalised at the point it becomes a link, so
// "0811…" dials and "0811…" opens wa.me/62811… — never a dead href.
function contactHref(item, kind) {
  if (kind === 'tel') {
    const tel = item.phone ? String(item.phone).replace(/[^\d+]/g, '') : '';
    return tel ? `tel:${tel}` : '';
  }
  const wa = item.whatsapp ? String(item.whatsapp).replace(/\D/g, '').replace(/^0/, '62') : '';
  return wa ? `https://wa.me/${wa}` : '';
}

function ServiceCard({ item, onDetail }) {
  const tone = CATEGORY_STYLE[item.category] || {
    color: '#514B7D',
    bg: '#EAE7F1',
    pillBg: '#EAE7F1',
    pillColor: '#514B7D',
  };
  const tel = contactHref(item, 'tel');
  const wa = contactHref(item, 'wa');
  // One contact button; the channels live behind it so the card stays calm.
  const [anchorEl, setAnchorEl] = useState(null);

  return (
    <Box
      sx={{
        p: { xs: 2.2, sm: '19px' },
        bgcolor: '#FFFFFF',
        border: '1px solid #E7E3EB',
        borderRadius: '14px',
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        gap: { xs: 2, sm: 2.5 },
      }}
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start', flex: 1, minWidth: 0 }}>
        {/* Category Icon Box (Figma: 50x50, r:13) */}
        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: '13px',
            bgcolor: tone.bg,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          <HeartHandshakeIcon color={tone.color} size={22} />
        </Box>

        {/* Info */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* Category Chip (Figma: Pill r:100, px: 9, py: 5, fontSize: 9) */}
          <Chip
            icon={<ShieldSecurity size={11} variant="Linear" />}
            label={item.category}
            size="small"
            sx={{
              bgcolor: tone.pillBg,
              color: tone.pillColor,
              borderRadius: '100px',
              fontSize: '10px',
              fontWeight: 700,
              height: 20,
              mb: 0.6,
              '& .MuiChip-icon': { color: tone.pillColor, ml: '4px', mr: '-2px' },
            }}
          />

          {/* Service Name (Figma: 15px, Plus Jakarta Sans) */}
          <Typography
            sx={{
              fontSize: 16,
              fontWeight: 650,
              color: '#252538',
              fontFamily: 'var(--font-plus-jakarta), sans-serif',
              lineHeight: 1.35,
              mb: 0.6,
            }}
          >
            {item.name}
          </Typography>

          {/* Meta rows */}
          <Stack spacing={0.35}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography sx={{ fontSize: '11px', color: '#85818C', minWidth: 92 }}>
                Wilayah layanan
              </Typography>
              <Typography sx={{ fontSize: '11px', fontWeight: 500, color: '#626477' }}>
                {item.city_or_unit || 'Kota Bandung'}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography sx={{ fontSize: '11px', color: '#85818C', minWidth: 92 }}>
                Ketersediaan
              </Typography>
              <Typography sx={{ fontSize: '11px', fontWeight: 500, color: '#626477' }}>
                {scheduleText(item)}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </Stack>

      {/* Action buttons (Figma: width 98px buttons) */}
      <Stack
        direction={{ xs: 'row', sm: 'column' }}
        spacing={1}
        sx={{
          width: { xs: '100%', sm: 'auto' },
          minWidth: { sm: 110 },
          justifyContent: 'flex-end',
          flexShrink: 0,
        }}
      >
        {/* One action per channel, grouped under Hubungi so the card shows a
            single button and the channel list appears only on click. */}
        {tel || wa ? (
          <>
            <Button
              onClick={(e) => setAnchorEl(e.currentTarget)}
              variant="contained"
              sx={contactBtnSx}
            >
              Hubungi
            </Button>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              slotProps={{ paper: { sx: { borderRadius: '11px', mt: 0.5, minWidth: 168 } } }}
            >
              {tel && (
                <MenuItem component="a" href={tel} sx={{ fontSize: 13, gap: 1.2 }}>
                  <Call size={16} variant="Linear" color="#514B7D" />
                  Telepon
                </MenuItem>
              )}
              {wa && (
                <MenuItem
                  component="a"
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ fontSize: 13, gap: 1.2 }}
                >
                  <Whatsapp size={16} variant="Linear" color="#27765C" />
                  WhatsApp
                </MenuItem>
              )}
            </Menu>
          </>
        ) : (
          <Button
            component="button"
            disabled
            variant="contained"
            sx={{ ...contactBtnSx, '&.Mui-disabled': { bgcolor: '#E5E3EA', color: '#85818C' } }}
          >
            Hubungi layanan
          </Button>
        )}
        <Button
          onClick={() => onDetail(item)}
          variant="outlined"
          sx={{
            height: 36,
            borderRadius: '11px',
            bgcolor: '#FFFFFF',
            borderColor: '#DCD8E5',
            color: '#514B7D',
            fontSize: 11,
            fontWeight: 650,
            px: 1.5,
            textTransform: 'none',
            flex: { xs: 1, sm: 'none' },
            '&:hover': { bgcolor: '#F7F5FB', borderColor: '#514B7D' },
          }}
        >
          Lihat detail
        </Button>
      </Stack>
    </Box>
  );
}

export default function DirektoriPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [items, setItems] = useState(null);
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [sortBy, setSortBy] = useState('default');
  const [universityName, setUniversityName] = useState('');
  // Same row the name comes from; the area-rawan view reuses it for the map
  // centre instead of asking the campus list a second time.
  const [myCampus, setMyCampus] = useState(null);
  // Two views of the same campus: the contact list and where reports cluster.
  const [view, setView] = useState('layanan');

  // The directory belongs to the signed-in campus: no session goes to login,
  // and the campus comes from the account, never from a picker of every campus.
  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, user, router]);

  useEffect(() => {
    if (!ready || !user) return;
    let alive = true;
    publicService
      .directory({ university_id: user.university_id, limit: 100 })
      .then((data) => alive && setItems(withFallback(Array.isArray(data) ? data : data?.data, DEMO_DIRECTORY)))
      .catch(() => alive && setItems(DEMO_DIRECTORY));
    return () => {
      alive = false;
    };
  }, [ready, user]);

  // Campus name is display-only; the list above is already scoped by the API.
  useEffect(() => {
    if (!user?.university_id) return;
    let alive = true;
    universityService
      .list()
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        const mine = list.find((u) => u.id === user.university_id);
        if (alive && mine) {
          setUniversityName(mine.name);
          setMyCampus({
            latitude: mine.latitude == null ? null : Number(mine.latitude),
            longitude: mine.longitude == null ? null : Number(mine.longitude),
            radius: Number(mine.radius) || 700,
            name: mine.name || '',
          });
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  const categoryOptions = useMemo(() => {
    const fromData = [...new Set((items || []).map((i) => i.category).filter(Boolean))];
    return fromData.length ? fromData : FALLBACK_CATEGORIES;
  }, [items]);

  const cities = useMemo(
    () => [...new Set((items || []).map((i) => i.city_or_unit).filter(Boolean))],
    [items]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = (items || []).filter((i) => {
      const matchQ =
        !needle ||
        `${i.name} ${i.city_or_unit || ''} ${i.description || ''} ${i.category || ''}`
          .toLowerCase()
          .includes(needle);
      const matchCity = !city || i.city_or_unit === city;
      const matchCat = categories.length === 0 || categories.includes(i.category);
      return matchQ && matchCity && matchCat;
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [items, q, city, categories, sortBy]);

  const handleResetFilters = () => {
    setQ('');
    setCity('');
    setCategories([]);
    setSortBy('default');
  };

  return (
    <Box sx={{ width: '100%', bgcolor: '#FFFFFF', minHeight: '100vh' }}>
      {/* SECTION HERO (Figma Node 21:3604 / bg: #F0EDF5 / height: 350px / py: 70px) */}
      <Box
        sx={{
          bgcolor: '#F0EDF5',
          pt: { xs: 5, md: '70px' },
          pb: { xs: 5, md: '70px' },
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: '2rem', md: '43px' },
              fontWeight: 400,
              fontFamily: 'var(--font-plus-jakarta), sans-serif',
              color: '#252538',
              lineHeight: { xs: 1.25, md: '64.5px' },
              letterSpacing: '-1.29px',
              textAlign: 'center',
              mt: 0,
              mb: 0,
            }}
          >
            Temukan Bantuan yang Tepat
          </Typography>
          <Typography
            sx={{
              fontSize: 13,
              fontFamily: 'var(--font-inter), sans-serif',
              color: '#626477',
              maxWidth: 670,
              lineHeight: '22.1px',
              textAlign: 'center',
              mx: 'auto',
              mt: '10px',
              mb: '25px',
            }}
          >
            Cari pilihan layanan berdasarkan kebutuhan dan wilayahmu. Layanan di halaman ini hanya dari
            kampusmu{universityName ? `, ${universityName}` : ''}.
          </Typography>

          {/* Search Box (Figma Node 21:3614 / max-width: 650px / height: 55px) */}
          <Box
            component="form"
            onSubmit={(e) => e.preventDefault()}
            sx={{
              width: '100%',
              maxWidth: 650,
              height: 55,
              bgcolor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E7E3EB',
              p: '5px 6px 5px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              boxShadow: '0 12px 30px rgba(44, 41, 62, 0.08)',
              mx: 'auto',
            }}
          >
            <SearchNormal1 size={18} variant="Linear" color="#626477" />

            <Box
              component="input"
              type="text"
              placeholder="Cari layanan atau wilayah..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              sx={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: 13,
                fontFamily: 'var(--font-inter), sans-serif',
                color: '#252538',
                bgcolor: 'transparent',
                '&::placeholder': { color: 'rgba(37, 37, 56, 0.5)' },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              sx={{
                width: 65,
                height: 42,
                borderRadius: '8px',
                bgcolor: '#514B7D',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'none',
                boxShadow: 'none',
                flexShrink: 0,
                '&:hover': { bgcolor: '#3F3A64', boxShadow: 'none' },
              }}
            >
              Cari
            </Button>
          </Box>

          {/* One directory, two readings: who to contact, and where reports cluster. */}
          <Tabs
            value={view}
            onChange={(_, v) => setView(v)}
            variant="scrollable"
            scrollButtons={false}
            sx={{
              mt: '25px',
              minHeight: 44,
              bgcolor: '#FFFFFF',
              borderRadius: '12px',
              p: 0.5,
              boxShadow: '0 8px 24px rgba(44, 41, 62, 0.06)',
              '& .MuiTab-root': {
                minHeight: 40,
                py: 0,
                px: 2,
                fontSize: 12.5,
                fontWeight: 650,
                textTransform: 'none',
                color: '#626477',
                minWidth: 'auto',
                borderRadius: '9px',
                gap: 0.75,
              },
              '& .Mui-selected': { color: '#514B7D !important', bgcolor: '#F0EDF5' },
              '& .MuiTabs-indicator': { display: 'none' },
            }}
          >
            <Tab value="layanan" label="Layanan bantuan" />
            <Tab
              value="area"
              icon={<Map1 size={15} variant="Linear" />}
              iconPosition="start"
              label="Area rawan"
            />
          </Tabs>
        </Container>
      </Box>

      {view === 'area' ? (
        <Container maxWidth="lg" sx={{ pt: { xs: 4, md: '45px' }, pb: { xs: 8, md: '90px' } }}>
          <Box sx={{ maxWidth: 980, mx: 'auto' }}>
            <Typography
              component="h2"
              sx={{
                fontFamily: 'var(--font-plus-jakarta), sans-serif',
                fontSize: { xs: '1.3rem', md: '1.6rem' },
                fontWeight: 650,
                color: '#252538',
                mb: 1,
              }}
            >
              Area yang perlu diwaspadai
            </Typography>
            <Typography sx={{ fontSize: 13, color: '#626477', lineHeight: 1.6, mb: 3, maxWidth: 640 }}>
              Titik di kampusmu dengan laporan terbanyak. Area dengan laporan terlalu sedikit
              sengaja disamarkan supaya tidak ada individu yang bisa dikenali.
              {universityName ? ` Data dari ${universityName}.` : ''}
            </Typography>
            {user?.university_id ? (
              <AreaRawanPanel campus={myCampus} />
            ) : (
              <Box sx={{ p: 4, bgcolor: '#FFFFFF', border: '1px solid #E7E3EB', borderRadius: '14px' }}>
                <Typography sx={{ fontWeight: 700, fontSize: 15, color: '#252538', mb: 0.75 }}>
                  Akunmu belum terhubung ke kampus
                </Typography>
                <Typography sx={{ fontSize: 13, color: '#626477', lineHeight: 1.6 }}>
                  Peta area rawan butuh afiliasi kampus. Lengkapi profil kampusmu dulu, lalu buka
                  tab ini lagi.
                </Typography>
              </Box>
            )}
          </Box>
        </Container>
      ) : (
      <Container maxWidth="lg" sx={{ pt: { xs: 4, md: '45px' }, pb: { xs: 8, md: '90px' } }}>
        <Grid container spacing={{ xs: 4, md: 3 }}>
          {/* LEFT SIDEBAR: FILTER (Figma Node 21:3629 / width: 210px) */}
          <Grid size={{ xs: 12, md: 2.5 }}>
            <Box sx={{ position: { md: 'sticky' }, top: 100 }}>
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography sx={{ fontSize: 15, fontWeight: 700, color: '#252538' }}>
                  Filter layanan
                </Typography>
                {(q || city || categories.length > 0) && (
                  <Typography
                    onClick={handleResetFilters}
                    sx={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      color: '#514B7D',
                      cursor: 'pointer',
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    Reset
                  </Typography>
                )}
              </Stack>

              {/* Wilayah Dropdown */}
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#626477', mb: 0.8 }}>
                Wilayah
              </Typography>
              <Select
                fullWidth
                size="small"
                displayEmpty
                value={city}
                onChange={(e) => setCity(e.target.value)}
                sx={{
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: '#FFFFFF',
                  fontSize: 12,
                  color: '#252538',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#DCD8E2',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#514B7D',
                  },
                }}
              >
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  Semua wilayah
                </MenuItem>
                {cities.map((c) => (
                  <MenuItem key={c} value={c} sx={{ fontSize: 12 }}>
                    {c}
                  </MenuItem>
                ))}
              </Select>

              {/* Jenis Layanan Checkboxes */}
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#626477', mt: 2.5, mb: 1 }}>
                Jenis Layanan
              </Typography>
              <Stack spacing={0.3}>
                {categoryOptions.map((c) => (
                  <FormControlLabel
                    key={c}
                    control={
                      <Checkbox
                        size="small"
                        checked={categories.includes(c)}
                        onChange={(e) =>
                          setCategories((prev) =>
                            e.target.checked ? [...prev, c] : prev.filter((x) => x !== c)
                          )
                        }
                        sx={{
                          p: '6px',
                          color: '#C0BCC8',
                          '&.Mui-checked': { color: '#514B7D' },
                        }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: 12.5, color: '#252538' }}>{c}</Typography>
                    }
                    sx={{ ml: -0.5, mr: 0 }}
                  />
                ))}
              </Stack>
            </Box>
          </Grid>

          {/* CENTER: SERVICE LIST (Figma Node 21:3681 / width: 730px) */}
          <Grid size={{ xs: 12, md: 6.8 }}>
            {/* Top Bar: Count & Sort */}
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 1.5,
              }}
            >
              <Typography sx={{ fontSize: 12.5, color: '#626477' }}>
                {items ? `${filtered.length} layanan ditemukan` : 'Memuat layanan...'}
              </Typography>
              <Button
                size="small"
                onClick={() => setSortBy((prev) => (prev === 'name' ? 'default' : 'name'))}
                endIcon={<ArrowDown2 size={12} variant="Linear" />}
                sx={{
                  color: '#626477',
                  fontSize: 12,
                  textTransform: 'none',
                  p: 0,
                  minWidth: 'auto',
                  '&:hover': { bgcolor: 'transparent', color: '#514B7D' },
                }}
              >
                Urutkan: {sortBy === 'name' ? 'Nama (A-Z)' : 'Rekomendasi'}
              </Button>
            </Stack>

            {/* Disclaimer Demonstration Banner (Figma Node 21:3699) */}
            <Box
              sx={{
                bgcolor: '#EDF2F8',
                borderRadius: '9px',
                p: '11px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 1.2,
                mb: 2,
              }}
            >
              <Box sx={{ flexShrink: 0, display: 'flex' }}>
                <InfoCircleIcon color="#466B9D" size={16} />
              </Box>
              <Typography sx={{ fontSize: '11px', color: '#466B9D', lineHeight: 1.45 }}>
                Direktori demonstrasi · Nama dan kontak layanan di bawah ini sepenuhnya fiktif dan tidak boleh digunakan untuk situasi nyata.
              </Typography>
            </Box>

            {/* Card List */}
            <Stack spacing={2}>
              {!items &&
                [0, 1, 2, 3].map((i) => (
                  <Skeleton
                    key={i}
                    variant="rounded"
                    height={140}
                    sx={{ borderRadius: '14px', bgcolor: '#F5F3F7' }}
                  />
                ))}

              {items && filtered.length === 0 && (
                <Box
                  sx={{
                    p: 5,
                    textAlign: 'center',
                    bgcolor: '#FFFFFF',
                    border: '1px solid #E7E3EB',
                    borderRadius: '14px',
                  }}
                >
                  <Typography sx={{ fontWeight: 700, fontSize: 16, color: '#252538', mb: 1 }}>
                    Belum ada yang cocok
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: '#626477', mb: 2 }}>
                    Coba ubah kata kunci atau kurangi filter agar lebih banyak layanan muncul.
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleResetFilters}
                    sx={{
                      textTransform: 'none',
                      borderRadius: '8px',
                      color: '#514B7D',
                      borderColor: '#514B7D',
                    }}
                  >
                    Reset Filter
                  </Button>
                </Box>
              )}

              {filtered.map((item) => (
                <ServiceCard key={item.id ?? item.name} item={item} onDetail={setSelectedItem} />
              ))}
            </Stack>
          </Grid>

          {/* RIGHT SIDEBAR: EMERGENCY CALLOUT (Figma Node 21:3818 / width: 210px) */}
          <Grid size={{ xs: 12, md: 2.7 }}>
            <Box
              sx={{
                bgcolor: '#FFF7E8',
                border: '1px solid #F3E3C5',
                borderRadius: '13px',
                p: '18px',
                position: { md: 'sticky' },
                top: 100,
              }}
            >
              <Box sx={{ mb: 1 }}>
                <WarningTriangleIcon color="#9A650E" size={24} />
              </Box>

              <Typography sx={{ fontSize: 14.5, fontWeight: 700, color: '#252538', mb: 1 }}>
                Butuh bantuan segera?
              </Typography>

              <Typography sx={{ fontSize: 12, color: '#626477', lineHeight: 1.6, mb: 2 }}>
                Jika kamu berada dalam bahaya langsung, hubungi layanan darurat resmi di wilayahmu atau orang terpercaya.
              </Typography>

              <Button
                component="a"
                href="tel:112"
                variant="outlined"
                fullWidth
                sx={{
                  height: 34,
                  borderRadius: '9px',
                  borderColor: 'rgba(154, 101, 14, 0.4)',
                  color: '#9A650E',
                  fontSize: 11.5,
                  fontWeight: 650,
                  textTransform: 'none',
                  '&:hover': {
                    borderColor: '#9A650E',
                    bgcolor: 'rgba(154, 101, 14, 0.06)',
                  },
                }}
              >
                Hubungi 112
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Container>
      )}

      {/* DETAIL MODAL */}
      <Dialog
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            p: 1.5,
          },
        }}
      >
        {selectedItem && (
          <>
            <DialogTitle sx={{ pb: 1, pr: 5 }}>
              <Typography
                variant="h2"
                sx={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#252538',
                  fontFamily: 'var(--font-plus-jakarta), sans-serif',
                }}
              >
                {selectedItem.name}
              </Typography>
              <Box
                sx={{
                  display: 'inline-block',
                  mt: 0.8,
                  px: 1.2,
                  py: '3px',
                  borderRadius: '100px',
                  fontSize: 10,
                  fontWeight: 700,
                  bgcolor: (CATEGORY_STYLE[selectedItem.category] || CATEGORY_STYLE.Konseling).pillBg,
                  color: (CATEGORY_STYLE[selectedItem.category] || CATEGORY_STYLE.Konseling).pillColor,
                }}
              >
                {selectedItem.category}
              </Box>
              <IconButton
                onClick={() => setSelectedItem(null)}
                sx={{ position: 'absolute', right: 12, top: 12, color: '#85818C' }}
              >
                <CloseCircle size={18} variant="Linear" />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ borderColor: '#E7E3EB' }}>
              <Typography sx={{ fontSize: 14, color: '#252538', mb: 2, lineHeight: 1.6 }}>
                {selectedItem.description || 'Layanan pendampingan dan dukungan komprehensif.'}
              </Typography>

              <Stack spacing={1.5} sx={{ bgcolor: '#F7F5FB', p: 2, borderRadius: '10px' }}>
                <Stack direction="row" spacing={1}>
                  <Typography sx={{ fontSize: 12, color: '#85818C', width: 120 }}>Wilayah:</Typography>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#252538' }}>
                    {selectedItem.city_or_unit || '-'}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1}>
                  <Typography sx={{ fontSize: 12, color: '#85818C', width: 120 }}>Jam Layanan:</Typography>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#252538' }}>
                    {scheduleText(selectedItem) || '-'}
                  </Typography>
                </Stack>
                {selectedItem.phone && (
                  <Stack direction="row" spacing={1}>
                    <Typography sx={{ fontSize: 12, color: '#85818C', width: 120 }}>Telepon:</Typography>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#252538' }}>
                      {selectedItem.phone}
                    </Typography>
                  </Stack>
                )}
                {selectedItem.whatsapp && (
                  <Stack direction="row" spacing={1}>
                    <Typography sx={{ fontSize: 12, color: '#85818C', width: 120 }}>WhatsApp:</Typography>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#252538' }}>
                      +{selectedItem.whatsapp}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button
                onClick={() => setSelectedItem(null)}
                sx={{ textTransform: 'none', color: '#626477', fontSize: 13 }}
              >
                Tutup
              </Button>
              {contactHref(selectedItem, 'tel') && (
                <Button
                  component="a"
                  href={contactHref(selectedItem, 'tel')}
                  variant="contained"
                  sx={dialogContactSx}
                >
                  Telepon
                </Button>
              )}
              {contactHref(selectedItem, 'wa') && (
                <Button
                  component="a"
                  href={contactHref(selectedItem, 'wa')}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  sx={dialogContactSx}
                >
                  WhatsApp
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
