import { defineConfig } from '@pandacss/dev';

import Preset from '@headout/eevee/tokens';

import { globalStyles, keyframeTokens } from 'Static/globalStyles';

export default defineConfig({
	preflight: false,
	presets: [Preset],
	include: [
		'./src/**/*.{js,jsx,ts,tsx}',
		'./pages/**/*.{js,jsx,ts,tsx}',
		'./node_modules/@headout/eevee/dist/**/*.{js,jsx,ts,tsx}',
		'./node_modules/@headout/espeon/dist/**/*.{js,jsx,ts,tsx}',
	],
	exclude: [],
	theme: {
		extend: {
			keyframes: keyframeTokens,
		},
	},
	outdir: 'styled-system',
	importMap: ['@headout/pixie'],
	jsxFramework: 'react',
	globalCss: globalStyles,
	staticCss: {
		css: [
			{
				properties: {
					WebkitLineClamp: ['1', '2', '3', '4', '5', '6', '7'],
				},
			},
		],
	},
});
