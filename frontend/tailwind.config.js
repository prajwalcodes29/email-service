export default {
  content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F5F3',
        surface: '#FFFFFF',
        raised: '#FAFAF8',
        line: {
          DEFAULT: '#E5E4DF',
          strong: '#D3D2CB',
        },
        ink: {
          DEFAULT: '#15171B',
          muted: '#5A5F68',
          subtle: '#8B909A',
        },
        accent: {
          DEFAULT: '#CE402A',
          strong: '#A93220',
          soft: '#FBEAE6',
          line: '#F1C7BE',
        },
        ok: {
          DEFAULT: '#1F7A55',
          soft: '#E4F2EB',
        },
        warn: {
          DEFAULT: '#9A6412',
          soft: '#FAF0DD',
        },
        danger: {
          DEFAULT: '#B3261E',
          soft: '#FBE9E7',
        },
        info: {
          DEFAULT: '#2C5CB8',
          soft: '#E8EEFA',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '10px',
        xl: '14px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(21,23,27,0.05)',
        pop: '0 16px 40px -16px rgba(21,23,27,0.28), 0 2px 6px rgba(21,23,27,0.06)',
      },
      transitionTimingFunction: {
        swift: 'cubic-bezier(0.23, 1, 0.32, 1)',
      },
    },
  },
  plugins: [],
}
