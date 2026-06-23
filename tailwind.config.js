/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                ink: '#1a1a2e',
                accent: '#4f46e5',
                muted: '#64748b',
            }
        },
    },
    plugins: [],
}
