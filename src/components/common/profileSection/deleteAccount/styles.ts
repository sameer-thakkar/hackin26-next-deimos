import { css } from '@headout/pixie/css';

export const spinAnimation = {
	'0%': {
		transform: 'rotate(0deg)',
	},
	'100%': {
		transform: 'rotate(360deg)',
	},
};

export const containerStyles = css({
	maxHeight: '[182px]',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
});

export const deleteModalContentStyles = css({
	width: '[460px]!',
});

export const deleteModalHeaderStyles = css({
	borderColor: 'transparent',
	position: 'absolute',
	zIndex: 'inherit',
	paddingLeft: '0',
	paddingBottom: '0',
	right: 0,
});

export const modalContentContainerStyles = css({
	position: 'relative',
	padding: 'space.24',
	width: '100%',
	height: '100%',
	'& .animate-in': {
		opacity: 'opacity.100',
		transform: '[scale(1)]',
		transition: '[all 0.3s ease-in-out]',
	},
	'& .animate-out': {
		opacity: 'opacity.0',
		transform: '[scale(0.95)]',
		transition: '[all 0.3s ease-in-out]',
	},
});
