import { css } from '@headout/pixie/css';

// Dot loader container styles
export const loaderContainerStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	backgroundBlendMode: 'luminosity',
	opacity: 1,
});

// SVG loader styles
export const svgLoaderStyles = css({
	width: '30px',
	height: '22px',
	color: 'semantic.icon.grey.1',

	'@media (max-width: 768px)': {
		width: '30px',
		height: '20px',
	},
});
