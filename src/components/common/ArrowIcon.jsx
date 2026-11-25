import Box from '@mui/material/Box';

export default function ArrowIcon({ sx, width = 16, height = 16, strokeWidth = 1.5, ...props }) {
  return (
    <Box
      component="svg"
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      sx={{
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        ...sx,
      }}
      {...props}
    >
      <path
        d="M3.333 8h9.334"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 3.333L12.667 8 8 12.667"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Box>
  );
}
