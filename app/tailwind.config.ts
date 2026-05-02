/** @type {import('tailwindcss').Config} */
const config = {
darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Hna baddelna el Azraq b-el Orange mte3ek
        primary: {
          DEFAULT: "#FF6B00", // El Orange s7i7
          hover: "#E65A00",   // Orange aghme9 chwaya lel hover
        },
        // El Alwen el gham9a mta3 el UI mte3ek
        dark: {
          bg: "#0a0a0b",      // Background Noir k7al
          card: "#161618",    // Couleur mta3 el Cards/Sidebar
          border: "#262626",  // Couleur mta3 el Borders f-el dark mode
        },
        // Khallitlak hedhom ken s-7aqtehom f-el text wala secondary items
        boxdark: "#1c2434",
        bodydark: "#aeaeae",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)"],
        mono: ["var(--font-geist-mono)"],
      },
    },
  },
  plugins: [],
};
  
  export default config;