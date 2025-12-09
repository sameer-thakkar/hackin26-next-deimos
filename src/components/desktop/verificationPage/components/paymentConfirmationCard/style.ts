import { css } from '@headout/pixie/css';

export const successIconScaleUpOnDesktopStyles = css({
	transform: 'scale(1.2)',

	'@media (max-width: 768px)': {
		transform: 'scale(1)',
	},
});

export const headoutPaymentSuccessIconAnimationStyles = css({
	position: 'relative !important',
	opacity: 0,
	transform: 'scale(0.4)',

	animation:
		'successIconScaleUpFadeIn 600ms cubic-bezier(0.7, 0, 0.3, 1) 50ms forwards',
});

/**
 * Standard payment success icon animation styles
 */
export const standardPaymentSuccessIconAnimationStyles = css({
	opacity: 0,
	transform: 'scale(0.4)',

	animation:
		'successIconScaleUpFadeIn 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',
});

/**
 * Wallet payment success icon animation styles
 *
 * Animation sequence:
 * - Scales up, fades in and moves up (50ms, 600ms)
 * - Scales down, fades out and moves down (2.45s, 800ms)
 */
export const walletPaymentSuccessIconAnimationStyles = css({
	opacity: 0,
	transform: 'scale(0.4)',

	animation:
		'successIconScaleUpFadeIn 600ms cubic-bezier(0.7, 0, 0.3, 1) 50ms forwards, successIconScaleDownFadeOut 800ms cubic-bezier(0.7, 0, 0.3, 1) 2450ms forwards',
});

/**
 * Success icon styles
 */
export const successIconContainerStyles = css({
	position: 'absolute',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
});

/**
 * Success icon scale up, fade in and move up animation
 */
export const successIconScaleUpFadeIn = {
	'0%': {
		transform: 'scale(0.4) translateY(170px)',
		opacity: 0,
	},
	'100%': {
		transform: 'scale(1) translateY(0)',
		opacity: 1,
	},
};

/**
 * Success icon scale down, fade out and move down animation
 */
export const successIconScaleDownFadeOut = {
	'0%': {
		transform: 'scale(1) translateY(0)',
		opacity: 1,
	},
	'100%': {
		transform: 'scale(0.4) translateY(170px)',
		opacity: 0,
	},
};

/**
 * Payment successful text currency container styles
 */
export const paymentSuccessfulTextCurrencyContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	gap: 'space.8',

	'@media (max-width: 768px)': {
		gap: 'space.4',
	},
});

/**
 * Payment successful text styles
 */
export const paymentSuccessfulTextStyles = css({
	fontSize: '21px',
	lineHeight: '28px',
	fontWeight: 'font.weight.600',
	textAlign: 'center',
	letterSpacing: 'ls.0',
	color: 'semantic.text.positive',
	marginTop: 'space.6',

	'@media (max-width: 768px)': {
		fontSize: '18px',
		lineHeight: '24px',
		fontWeight: 'font.weight.600',
		marginTop: '-space.8',
	},
});

/**
 * Currency text styles
 */
export const currencyTextStyles = css({
	fontSize: '24px',
	lineHeight: '28px',
	fontWeight: 'font.weight.600',
	textAlign: 'center',
	letterSpacing: 'ls.4',
	color: 'semantic.text.grey.1',

	'@media (max-width: 768px)': {
		fontSize: '24px',
		lineHeight: '28px',
		letterSpacing: 'ls.0',
		fontWeight: 'font.weight.600',
	},
});
