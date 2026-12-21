/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#ffffff",
        ink: {
          DEFAULT: "#1c1917",
          muted: "#57534e",
          light: "#78716c",
        },
        peacock: {
          DEFAULT: "#0e7490",
          dark: "#155e75",
          deep: "#164e63",
          light: "#e0f2fe",
          surface: "#ecfeff",
        },
        turmeric: {
          DEFAULT: "#d97706",
          dark: "#b45309",
          deep: "#92400e",
          light: "#fef3c7",
          surface: "#fffbeb",
        },
        vermilion: {
          DEFAULT: "#dc2626",
          dark: "#b91c1c",
          deep: "#991b1b",
          light: "#fee2e2",
        },
        bark: {
          DEFAULT: "#451a03",
          light: "#78350f",
          deep: "#290e02",
        },
        sand: {
          DEFAULT: "#faf7f2",
          dark: "#f3ede2",
          border: "#e7ded0",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-karla)", "sans-serif"],
      },
      boxShadow: {
        artisanal: "0 10px 30px -5px rgba(69, 26, 3, 0.08)",
        "artisanal-lg": "0 20px 40px -10px rgba(69, 26, 3, 0.12)",
        glow: "0 0 25px rgba(217, 119, 6, 0.25)",
      },
      borderRadius: {
        pill: "9999px",
        artisanal: "1.25rem",
      },
    },
  },
  plugins: [],
};
