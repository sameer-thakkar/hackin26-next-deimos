import { css } from '@headout/pixie/css';

export const inlineLoaderStyles = css.raw({
	position: 'relative',
	width: '2.25rem',
	height: '2.25rem',
	display: 'flex',
	opacity: 'opacity.100',
	visibility: 'visible',
	transition: 'opacity 0.15s',

	'&::after, &::before': {
		content: '""',
		position: 'absolute',
		borderRadius: '100%',
		borderWidth: '0.25rem',
		borderStyle: 'solid',
		borderColor: 'core.grey.100',
		width: '100%',
		height: '100%',
	},

	'&::before': {
		borderTopColor: 'core.primary.purps',
		zIndex: 1,
		animation: 'spinAnimation 1s infinite',
	},
});
