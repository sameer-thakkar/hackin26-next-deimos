import { css } from '@headout/pixie/css';

export const container = css({
	height: '2rem',
	paddingX: '1rem',
	paddingY: '0.5rem',
	backgroundColor: 'semantic.surface.light.success.1',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'flex-start',
	overflow: 'hidden',
	position: 'relative',
	transform: 'translateY(0)',
	transition: 'transform 0.3s ease-out, opacity 0.3s ease-out',
	opacity: 1,
	boxShadow:
		'0 -1px 0 0 rgba(7, 136, 66, 0.05) inset, 0 1px 0 0 rgba(7, 136, 66, 0.05) inset',
});

export const containerHidden = css({
	transform: 'translateY(100%)',
	opacity: 0,
});

export const iconContainer = css({
	position: 'absolute',
	right: '-0.5rem',
	top: 0,
	bottom: 0,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});

export const iconStyles = css({
	color: 'semantic.text.positive',
	rotate: '-14.98deg',
	opacity: 0.1,
});

export const infoIconStyles = css({
	marginLeft: 'space.6',
	height: '0.875rem',
	width: '0.875rem',
	marginTop: 'space.1',
});

export const infoIconContainerStyles = css({
	position: 'absolute',
	right: '-0.5rem',
	top: 0,
	bottom: 0,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});
