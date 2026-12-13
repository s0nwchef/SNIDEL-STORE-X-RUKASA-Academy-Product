/** @type {import('tailwindcss').Config} */
module.exports = {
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
        display: ["CormorantGaramond_600SemiBold", "Cormorant Garamond", "Georgia", "serif"],
        sans: ["PlusJakartaSans_400Regular", "Plus Jakarta Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
};
