export const fontFamilies = {
  displayRegular: "CormorantGaramond_400Regular",
  displaySemiBold: "CormorantGaramond_600SemiBold",
  displayItalic: "CormorantGaramond_400Regular_Italic",
  sansRegular: "PlusJakartaSans_400Regular",
  sansMedium: "PlusJakartaSans_500Medium",
  sansSemiBold: "PlusJakartaSans_600SemiBold",
} as const;

export const typography = {
  displayLarge: {
    fontFamily: fontFamilies.displaySemiBold,
    fontSize: 32,
    lineHeight: 38,
  },
  displayMedium: {
    fontFamily: fontFamilies.displaySemiBold,
    fontSize: 24,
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
