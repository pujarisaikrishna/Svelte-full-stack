/** @type {import('tailwindcss').Config} */
export default {
	darkMode: 'class',
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			fontFamily: {
				display: ['"Playfair Display"', 'Georgia', 'serif'],
				body: ['"DM Sans"', 'system-ui', 'sans-serif'],
				mono: ['"JetBrains Mono"', 'monospace']
			},
			colors: {
				cream: {
					50: '#fdfcf7',
					100: '#faf8ef',
					200: '#f5f0dc',
					300: '#ede5c4'
				},
				ink: {
					50: '#f5f4f1',
					100: '#e8e5de',
					200: '#cdc8bc',
					300: '#a8a097',
					400: '#7d7469',
					500: '#5c5248',
					600: '#453c33',
					700: '#332c24',
					800: '#221d18',
					900: '#13100d'
				},
				amber: {
					400: '#f59e0b',
					500: '#d97706',
					600: '#b45309'
				}
			},
			animation: {
				'slide-up': 'slideUp 0.3s ease-out',
				'slide-down': 'slideDown 0.3s ease-out',
				'fade-in': 'fadeIn 0.2s ease-out',
				'scale-in': 'scaleIn 0.2s ease-out',
				shimmer: 'shimmer 1.5s infinite'
			},
			keyframes: {
				slideUp: {
					from: { transform: 'translateY(16px)', opacity: '0' },
					to: { transform: 'translateY(0)', opacity: '1' }
				},
				slideDown: {
					from: { transform: 'translateY(-16px)', opacity: '0' },
					to: { transform: 'translateY(0)', opacity: '1' }
				},
				fadeIn: {
					from: { opacity: '0' },
					to: { opacity: '1' }
				},
				scaleIn: {
					from: { transform: 'scale(0.95)', opacity: '0' },
					to: { transform: 'scale(1)', opacity: '1' }
				},
				shimmer: {
					'0%': { backgroundPosition: '-200% 0' },
					'100%': { backgroundPosition: '200% 0' }
				}
			}
		}
	},
	plugins: []
};
