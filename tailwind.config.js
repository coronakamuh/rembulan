/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#fdfbf6",
          100: "#f6f1e4",
          200: "#efe8d6",
          300: "#e6dcc4",
          400: "#d9ccaa",
        },
        gold: {
          100: "#f8edc4",
          200: "#f0dc98",
          300: "#e6c872",
          400: "#d9b04a",
          500: "#b8902f",
          // gelap agar teks emas tetap terbaca di atas krem
          600: "#7d5c10",
          700: "#6b4e10",
        },
        ink: {
          700: "#5c4d36",
          800: "#43361f",
          900: "#2b2418",
        },
        terra: "#b45309",
      },
      // Hierarki lebih tenang: "extrabold" lama diturunkan ke bold (700)
      fontWeight: {
        extrabold: "700",
      },
      fontFamily: {
        // judul memakai huruf yang sama dengan isi (minimalis, tanpa serif)
        display: ['"Inter"', "system-ui", "-apple-system", '"Segoe UI"', "Roboto", "sans-serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", '"Segoe UI"', "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
