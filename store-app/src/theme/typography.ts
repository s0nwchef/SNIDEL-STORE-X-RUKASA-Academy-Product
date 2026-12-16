export const fontFamilies = {
  logo: "NotoSerif_500Medium",
  displayRegular: "NotoSerif_400Regular",
  displaySemiBold: "NotoSerif_600SemiBold",
  displayBold: "NotoSerif_700Bold",
  sansRegular: "NotoSerif_400Regular",
  sansMedium: "NotoSerif_500Medium",
  sansSemiBold: "NotoSerif_600SemiBold",
  sansBold: "NotoSerif_700Bold",
} as const;

export const typography = {
  displayLarge: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 28,
    lineHeight: 36,
  },
  displayMedium: {
    fontFamily: fontFamilies.displaySemiBold,
    fontSize: 22,
    lineHeight: 30,
  },
  heading: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: 15,
    lineHeight: 22,
  },
  bodyMedium: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: 12,
    lineHeight: 16,
  },
} as const;
