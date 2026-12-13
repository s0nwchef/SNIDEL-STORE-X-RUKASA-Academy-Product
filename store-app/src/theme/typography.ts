export const fontFamilies = {
  displayRegular: "CormorantGaramond_600SemiBold",
  displaySemiBold: "CormorantGaramond_600SemiBold",
  displayBold: "CormorantGaramond_700Bold",
  sansRegular: "PlusJakartaSans_400Regular",
  sansMedium: "PlusJakartaSans_500Medium",
  sansSemiBold: "PlusJakartaSans_600SemiBold",
  sansBold: "PlusJakartaSans_700Bold",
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
