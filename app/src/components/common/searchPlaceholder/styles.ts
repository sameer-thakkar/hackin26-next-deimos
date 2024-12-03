import { css, cva } from '@headout/pixie/css';

export const container = css({
	position: 'absolute',
	left: '1rem',
	height: '1.25rem',
	overflow: 'hidden',
	pointerEvents: 'none',
	display: 'flex',
	marginTop: '0.0625rem',

	'@media (max-width: 768px)': {
		color: 'semantic.text.grey.3',
		marginTop: '0.1875rem',
	},
});

export const scrollingContainer = css({
	transform: 'translateY(0)',
	transition: 'transform 0.6s ease-in-out',
	display: 'flex',
	flexDirection: 'column',
});

export const placeholderItem = cva({
	base: {
		color: 'semantic.text.grey.3',
		marginBottom: 'space.2',
		transition: 'opacity 0.4s ease-in-out',
		opacity: 'opacity.0',
		marginRight: 'space.4',

		_first: {
			opacity: 'opacity.100',
		},

		'@media (max-width: 768px)': {
			marginRight: 'space.3',
		},
	},
	variants: {
		typeLabel: {
			regular: {
				textStyle: 'Semantics/UI Label/Regular',
			},
			medium: {
				textStyle: 'Semantics/UI Label/Medium',
			},
		},
	},
});
