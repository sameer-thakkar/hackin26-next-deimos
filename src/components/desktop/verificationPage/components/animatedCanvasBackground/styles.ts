import { css } from '@headout/pixie/css';

/**
 * Wrapper for the animated canvas background with blending effects
 * Uses safe-area-inset-bottom to respect browser chrome on iOS Safari
 */
export const canvasWrapperStyles = css({
	position: 'fixed',
	bottom: 'env(safe-area-inset-bottom, 0px)',
	left: 0,
	right: 0,
	width: '100%',
	height: '201px',
	zIndex: 0,
	pointerEvents: 'none',
	// Gradient overlay to blend with white background
	'&::before': {
		content: '""',
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		height: '500px',
		background:
			'linear-gradient(to bottom, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0) 100%)',
		zIndex: 1,
		pointerEvents: 'none',
	},
});

/**
 * Animated canvas background styles
 * Positioned fixed at the bottom, covering full width and height
 */
export const canvasStyles = css({
	position: 'absolute',
	bottom: 0,
	left: 0,
	right: 0,
	width: '100%',
	height: '200px',
	objectFit: 'cover',
});
