import { defineConfig } from '@pandacss/dev';

import Preset from '@headout/eevee/tokens';

import { snowflakeKeyframes } from 'Components/desktop/snowAnimation/styles';

import { globalStyles, keyframeTokens } from 'Static/globalStyles';

export default defineConfig({
	preflight: false,
	presets: [Preset],
	include: [
		'./src/(components|containers)/**/*.{js,jsx,ts,tsx}',
		'./pages/**/*.{js,jsx,ts,tsx}',
		'./app/**/*.{js,jsx,ts,tsx}',
		'./node_modules/@headout/eevee/dist/**/*.{js,jsx,ts,tsx}',
		'./node_modules/@headout/espeon/dist/**/*.{js,jsx,ts,tsx}',
	],
	exclude: [
		'**/*.d.ts',
		'**/*/types.{js,jsx,ts,tsx}',
		'./pages/api/**/*.{js,jsx,ts,tsx}',
		'./app/src/(utils|api|hooks)/**/*.{js,jsx,ts,tsx}',
		'./node_modules/@headout/espeon/dist/(constants|hooks|types|utils)/*.{js,jsx,ts,tsx}',
	],
	theme: {
		extend: {
			keyframes: {
				...keyframeTokens,
				...snowflakeKeyframes,
				overflowAnimation: {
					'0%': { overflow: 'hidden' },
					'100%': { overflow: 'visible' },
				},
				searchFadeInAnimation: {
					'0%': { top: '0', opacity: '0' },
					'100%': { top: '4.625rem', opacity: '1' },
				},
				headerSearchFadeInAnimation: {
					'0%': { top: '0', opacity: '0' },
					'100%': { top: '3.5rem', opacity: '1' },
				},
				loadingDotsAnimation: {
					'0%': { opacity: '0.4', transform: 'scale(1, 1)' },
					'50%': { opacity: '1', transform: 'scale(1.2, 1.2)' },
					'100%': { opacity: '0.4', transform: 'scale(1, 1)' },
				},
				spinAnimation: {
					'0%': { transform: 'rotate(0deg)' },
					'100%': { transform: 'rotate(360deg)' },
				},
				textShimmer: {
					from: { backgroundPosition: '-1000px 0' },
					to: { backgroundPosition: '1000px 0' },
				},
			},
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
