export const palette = {
  ivory: "#FAF7F2",
  cream: "#F3EDE4",
  beige: "#EAE1D5",
  greige: "#D4C9BC",
  mocha: "#7A6658",
  charcoal: "#1F1B1A",
  blush: "#EBC8CF",
  lavender: "#DDD4EC",
  sky: "#CBDCE8",
  mint: "#CDE0D5",
} as const;

export const colors = {
  ...palette,
  background: palette.ivory,
  surface: palette.cream,
  surfaceAlt: palette.beige,
  border: palette.greige,
  textPrimary: palette.charcoal,
  textSecondary: palette.mocha,
  onAccent: palette.ivory,
  error: "#9F2D37",
  success: "#2D6A4F",
  warning: "#9A6700",
} as const;
