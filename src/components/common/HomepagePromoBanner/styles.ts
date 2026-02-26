import { css } from '@headout/pixie/css';

export const promoWrapperStyles = css({
	background: 'semantic.surface.light.grey.3',
	cursor: 'pointer',
	rounded: 'radius.16',
	overflow: 'hidden',

	'@media only screen and (max-width: 768px)': {
		width: '[calc(100vw - 2rem)]',
	},

	'@media only screen and (min-width: 768px)': {
		height: '[19.625rem]',
		width: '[75rem]',
	},
});

export const promoImageStyles = css({
	width: '[100%]',
	height: '[100%]',
	objectFit: 'cover',
});
