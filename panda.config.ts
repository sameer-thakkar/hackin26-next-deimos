import { defineConfig } from '@pandacss/dev';

import Preset from '@headout/eevee/tokens';

import { verificationPageKeyframeTokens } from 'Components/desktop/verificationPage/styles';

import { globalStyles, keyframeTokens } from 'Static/globalStyles';

export default defineConfig({
	lightningcss: true,
	preflight: false,
	presets: [Preset],
	logLevel: 'error',
	include: [
		'./src/(components|containers)/**/*.{js,jsx,ts,tsx}',
		'./pages/**/*.{js,jsx,ts,tsx}',
		'./node_modules/@headout/eevee/dist/**/*.{js,jsx,ts,tsx}',
		'./node_modules/@headout/espeon/dist/**/*.{js,jsx,ts,tsx}',
	],
	exclude: [
		'**/*.d.ts',
		'**/*/(types|interface|constants|utils).{js,jsx,ts,tsx}',
		'**/*.test.{js,jsx,ts,tsx}',
		'./pages/api/**/*.{js,jsx,ts,tsx}',
		'./node_modules/@headout/espeon/dist/(constants|hooks|types|utils)/*.{js,jsx,ts,tsx}',
		'./node_modules/@headout/eevee/dist/tokens/**/*.{js,jsx,ts,tsx}',
	],
	theme: {
		extend: {
			keyframes: {
				...keyframeTokens,
				// todo: move these keyframes to the aqua package if guide profiles experiment scales to 100%
				badgeSwayLeft: {
					'0%': { transform: 'rotate(0)' },
					'50%': { transform: 'rotate(12deg)' },
					'100%': { transform: 'rotate(0)' },
				},
				badgeSwayRight: {
					'0%': { transform: 'rotate(0)' },
					'50%': { transform: 'rotate(-12deg)' },
					'100%': { transform: 'rotate(0)' },
				},
				...verificationPageKeyframeTokens,
			},
		},
	},
	conditions: {
		extend: {
			mobile: '@media (max-width: 768px)',
			desktop: '@media (min-width: 768px)',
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
