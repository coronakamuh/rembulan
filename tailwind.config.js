/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#fffdf8",
          100: "#fbf6ea",
          200: "#f5ecd6",
          300: "#ecdfbf",
          400: "#dccba0",
        },
        gold: {
          100: "#f8ecc2",
          200: "#efd98f",
          300: "#e3c25f",
          400: "#d0a63a",
          500: "#b88a22",
          // lebih gelap dari sebelumnya (#8f6a16) agar teks emas kontrasnya cukup di atas krem
          600: "#7d5c10",
          700: "#6b4e10",
        },
        ink: {
          700: "#5a4630",
          800: "#43341f",
          900: "#2e2313",
        },
      },
      // Hierarki lebih jelas: "extrabold" lama diturunkan ke bold (700)
      fontWeight: {
        extrabold: "700",
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Nunito"', "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
