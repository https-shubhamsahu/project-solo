/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#040404', // Ultra-dark
        surface: '#0A0A0A', // Dark gray card overlay
        primary: '#00e5ff',   // Cyan/Blue System Accent
        secondary: '#0055ff', // Deep Blue
        success: '#00ff66',   // Neon Green
        danger: '#ff003c',    // Alert Red
        warning: '#ffcc00',   // System Warning
        'card-bg': 'rgba(10, 10, 10, 0.95)',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Rajdhani', 'Orbitron', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 10px rgba(0, 229, 255, 0.4), 0 0 20px rgba(0, 229, 255, 0.2)',
        'glow-danger': '0 0 10px rgba(255, 0, 60, 0.4), 0 0 20px rgba(255, 0, 60, 0.2)',
        'glow-success': '0 0 10px rgba(0, 255, 102, 0.4), 0 0 20px rgba(0, 255, 102, 0.2)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 229, 255, 0.2)' },
          '100%': { boxShadow: '0 0 15px rgba(0, 229, 255, 0.6)' },
        }
      }
    },
  },
  plugins: [],
}
