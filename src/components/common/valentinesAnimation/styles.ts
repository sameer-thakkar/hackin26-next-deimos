import { defineKeyframes } from '@pandacss/dev';

import { css } from '@headout/pixie/css';

const float = {
	'0%': {
		transform: 'translateY(0) translateX(0) scale(1)',
		opacity: 1,
	},
	'100%': {
		transform: 'translateY(-9rem) translateX(10px) scale(2)',
		opacity: 0,
	},
};

export const heartKeyframes = defineKeyframes({
	float,
});

export const heartStyles = css({
	zIndex: 1,
	display: 'inline-block',
	position: 'absolute',
	bottom: '0',
	animation: 'float 4s infinite ease-out',
	color: 'core.candy.400',
	opacity: 0,
	left: 'var(--var-left)',
	animationDelay: 'var(--var-delay)',
	animationDuration: 'var(--var-duration)',
});
