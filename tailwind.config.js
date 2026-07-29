/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        // 茶渍色系 - 主色
        tea: {
          50: "#F4EDE0", // 宣纸白 - 背景
          100: "#EDE3D2",
          200: "#DCCBB0",
          300: "#C9B89A", // 淡茶 - 分隔/卡片底
          400: "#B5A082",
          500: "#8C7B6B", // 茶渍米褐 - 主色
          600: "#7A6A5B",
          700: "#5C4D40",
        },
        // 棕色系 - 双拼深色
        brown: {
          800: "#4A3828",
          900: "#3E2C20", // 典藏深棕 - 双拼主色
          950: "#2A2018", // 墨色 - 文字
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"EB Garamond"', 'Georgia', 'serif'],
        garamond: ['"EB Garamond"', 'Georgia', 'serif'],
        song: ['"Noto Serif SC"', 'serif'],
      },
      borderRadius: {
        none: "0",
        DEFAULT: "0",
        sm: "0",
        md: "0",
        lg: "0",
        xl: "0",
        "2xl": "0",
        "3xl": "0",
        full: "0",
      },
      transitionTimingFunction: {
        fade: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
  },
  plugins: [],
};
