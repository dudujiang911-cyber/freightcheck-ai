/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "PingFang SC",
          "Microsoft YaHei",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        glow: "0 0 48px rgba(99, 102, 241, 0.28)",
        emerald: "0 0 40px rgba(16, 185, 129, 0.25)",
        amber: "0 0 40px rgba(245, 158, 11, 0.24)",
        rose: "0 0 40px rgba(244, 63, 94, 0.24)",
      },
    },
  },
  plugins: [],
};
