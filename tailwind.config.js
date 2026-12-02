// Tailwind CSS 3.4 (e não o 4): o v4 só funciona em navegadores muito novos
// (Safari 16.4+, Chrome 111+). O v3 funciona também em iPhones e Androids antigos.
import plugin from 'tailwindcss/plugin';

// Cores da marca (tiradas da logo Mega Beauty) — viram classes (bg-plum-800…)
// e variáveis CSS (--color-plum-800). Roxo e bege predominam; o azul da logo
// fica nos textos e nos tons mais escuros.
const colors = {
  // Roxo da logo (#99128A); os tons mais escuros vão para o azul da logo (#1C1D6F)
  plum: {
    50: '#fbf4fa',
    100: '#f5e6f3',
    200: '#eacbe6',
    300: '#d9a3d3',
    400: '#c06cb8',
    500: '#a2169a',
    600: '#99128a',
    700: '#7a1681',
    800: '#5a1a7e',
    900: '#2b1f6e',
    950: '#151858',
  },
  // Magenta do "BEAUTY" — detalhes e fim dos degradês
  orchid: { 400: '#d26ac8', 500: '#a51b9f', 600: '#8a1683' },
  // Bege/dourado da logo (#DAB791)
  gold: {
    50: '#fcf8f2',
    100: '#f7eee0',
    200: '#efdcc0',
    300: '#e4c7a1',
    400: '#dab791',
    500: '#c49f77',
    600: '#a98b67',
    700: '#86694a',
    800: '#5e4932',
  },
  // Detalhes florais (pétalas e miolo) nos tons da marca
  blossom: { 200: '#f1dfc6', 300: '#e6cba5' },
  pollen: '#dab791',
  // Texto: azul da logo
  ink: { DEFAULT: '#151858', soft: '#55577e' },
  // Fundo das telas: bege bem claro
  paper: '#fcf8f2',
  // Vermelho das mensagens de erro, no mesmo tom do Tailwind 4
  red: { 50: '#fef2f2', 200: '#ffc9c9', 700: '#c10007' },
};

const fonts = {
  display: ["'Playfair Display'", 'Georgia', 'serif'],
  sans: ["'Nunito'", "'Segoe UI'", 'system-ui', '-apple-system', 'sans-serif'],
};

const shadows = {
  soft: '0 10px 30px -12px rgb(90 26 126 / 0.3)',
  lift: '0 18px 40px -16px rgb(90 26 126 / 0.5)',
};

function cssVars() {
  const vars = {};
  for (const [name, value] of Object.entries(colors)) {
    if (typeof value === 'string') vars[`--color-${name}`] = value;
    else
      for (const [shade, hex] of Object.entries(value))
        vars[shade === 'DEFAULT' ? `--color-${name}` : `--color-${name}-${shade}`] = hex;
  }
  for (const [name, stack] of Object.entries(fonts)) vars[`--font-${name}`] = stack.join(', ');
  for (const [name, value] of Object.entries(shadows)) vars[`--shadow-${name}`] = value;
  return vars;
}

// Mesma escala livre do Tailwind 4 (p-13, size-18, /12…), para o visual não mudar
const range = (to, step = 1) => Array.from({ length: Math.floor(to / step) + 1 }, (_, i) => i * step);
const spacing = Object.fromEntries(range(100, 0.5).map((n) => [String(n), n === 0 ? '0px' : `${n * 0.25}rem`]));
const opacity = Object.fromEntries(range(100).map((n) => [String(n), String(n / 100)]));
// Tamanhos de letra com a altura de linha proporcional, igual ao Tailwind 4
const fontSize = Object.fromEntries(
  [
    ['xs', 0.75, 1],
    ['sm', 0.875, 1.25],
    ['base', 1, 1.5],
    ['lg', 1.125, 1.75],
    ['xl', 1.25, 1.75],
    ['2xl', 1.5, 2],
    ['3xl', 1.875, 2.25],
    ['4xl', 2.25, 2.5],
    ['5xl', 3, 3],
    ['6xl', 3.75, 3.75],
    ['7xl', 4.5, 4.5],
  ].map(([name, size, leading]) => [name, [`${size}rem`, { lineHeight: String(+(leading / size).toFixed(4)) }]]),
);

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  future: {
    // Como no Tailwind 4: efeitos de "hover" só onde existe mouse (no celular não ficam presos)
    hoverOnlyWhenSupported: true,
  },
  theme: {
    fontSize,
    extend: {
      colors,
      fontFamily: fonts,
      boxShadow: shadows,
      spacing,
      opacity,
      zIndex: Object.fromEntries(range(100).map((n) => [String(n), String(n)])),
      // Como no Tailwind 4: borda e anel sem cor definida usam a cor do texto
      borderColor: { DEFAULT: 'currentColor' },
      ringColor: { DEFAULT: 'currentColor' },
      ringWidth: { DEFAULT: '1px' },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({ ':root': cssVars() });
    }),
  ],
};
