import { css, cva } from '@headout/pixie/css';

export const currencyTooltipStyles = cva({
	base: {
		zIndex: 3, // To show the tooltip above the blur overlay effect applied to the last menu items
		position: 'absolute',
		right: 'space.12',
		top: '[calc(100% + token(spacing.space.20))]',
	},
	variants: {
		isMobile: {
			true: {
				right: '0',
				top: '[calc(100% + token(spacing.space.12))]',
			},
		},
	},
});

export const mobileTooltipPointerStyles = css.raw({
	'@media (max-width: 768px)': {
		right: 'space.20',
		'& svg': {
			stroke: 'none !important', // required to override styles applied by transparent mweb header
		},
	},
});
