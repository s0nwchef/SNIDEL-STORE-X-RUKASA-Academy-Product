/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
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
        danger: "#9F2D37",
        success: "#2D6A4F",
        warning: "#9A6700",
      },
      fontFamily: {
        logo: ["NotoSerif_500Medium", "Cambria", "Georgia", "serif"],
        display: ["NotoSerif_600SemiBold", "Cambria", "Georgia", "serif"],
        sans: ["NotoSerif_400Regular", "Cambria", "Georgia", "serif"],
      },
      borderRadius: {
        card: "28px",
        sheet: "30px",
      },
    },
  },
  plugins: [],
};
