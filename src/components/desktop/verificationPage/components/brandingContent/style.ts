import { css } from '@headout/pixie/css';

export const commonTextStyles = css({
	fontSize: '28px',
	lineHeight: '40px',
	fontWeight: '500',
	letterSpacing: 'ls.0',
	color: 'semantic.text.grey.1',
	textAlign: 'center',
	fontFamily: 'font.family.hd',

	'@media (max-width: 768px)': {
		fontSize: '22px',
		lineHeight: '32px',
	},
});

export const upcomingExperienceMessageTextStyles = css({
	fontSize: '24px',
	color: 'semantic.text.grey.2',
	lineHeight: '32px',

	'@media (max-width: 768px)': {
		fontSize: '18px',
		lineHeight: '25px',
	},
});

/**
 * Standard payment success branding content styles
 */
export const standardPaymentThisExperienceTextAnimation = css({
	animation:
		'standardPaymentThisExperienceTextSlideUpFadeIn 800ms cubic-bezier(0.7, 0, 0.3, 1) both, standardPaymentThisExperienceTextFadeOut 800ms cubic-bezier(0.7, 0, 0.3, 1) 2800ms forwards',
});

/**
 * 'This experience' Text slide up fade in animation
 */
export const standardPaymentThisExperienceTextSlideUpFadeIn = {
	'0%': {
		transform: 'translateY(65px)',
		opacity: 0,
	},
	'100%': {
		transform: 'translateY(0)',
		opacity: 1,
	},
};

/**
 * 'This experience' Text fade out animation
 */
export const standardPaymentThisExperienceTextFadeOut = {
	'0%': {
		opacity: 1,
	},
	'100%': {
		opacity: 0,
	},
};

/**
 * Wallet payment success branding content styles
 */
export const walletPaymentThisExperienceTextAnimation = css({
	animation:
		'walletPaymentThisExperienceTextSlideDownFadeIn 800ms cubic-bezier(0.7, 0, 0.3, 1) 2450ms both, standardPaymentThisExperienceTextFadeOut 800ms cubic-bezier(0.7, 0, 0.3, 1) 4950ms forwards',
});

/**
 * 'This experience' Text slide up fade in animation
 */
export const walletPaymentThisExperienceTextSlideDownFadeIn = {
	'0%': {
		transform: 'translateY(-140px)',
		opacity: 0,
	},
	'100%': {
		transform: 'translateY(0)',
		opacity: 1,
	},
};

/**
 * Standard payment success 'Powered by' text and Headout brand wrapper styles
 */
export const standardPaymentPoweredBySectionAnimation = css({
	animation:
		'standardPaymentThisExperienceTextSlideUpFadeIn 800ms cubic-bezier(0.7, 0, 0.3, 1) both, poweredByTextSlideDownAndScaleDown 800ms cubic-bezier(0.7, 0, 0.3, 1) 2800ms forwards, poweredByTextMoveUpFadeOut 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',
});

/**
 * Wallet payment success 'Powered by' text and Headout brand wrapper styles
 */
export const walletPaymentPoweredBySectionAnimation = css({
	animation:
		'walletPaymentThisExperienceTextSlideDownFadeIn 800ms cubic-bezier(0.7, 0, 0.3, 1) 2450ms both, poweredByTextSlideDownAndScaleDown 800ms cubic-bezier(0.7, 0, 0.3, 1) 4950ms forwards, poweredByTextMoveUpFadeOut 600ms cubic-bezier(0.7, 0, 0.3, 1) 9700ms forwards',
});

/**
 * 'Powered by' text and Headout brand wrapper styles
 */
export const poweredByTextAndHeadoutBrandWrapperStyles = css({
	display: 'flex',
	position: 'absolute',
	alignItems: 'center',
	gap: '9px',
	width: 'max-content',
	top: '40px',

	'@media (max-width: 768px)': {
		gap: '5.3px',
		top: '32px',
	},
});

/**
 * Powered by text slide down and scale down animation
 */
export const poweredByTextSlideDownAndScaleDown = {
	'0%': {
		transform: 'scale(1)',
		top: '40px',

		'@media (max-width: 768px)': {
			top: '32px',
		},
	},
	'100%': {
		transform: 'scale(0.75)',
		top: 'calc(100dvh - 55dvh - 12px)',
	},
};

/**
 * Powered by text move up and fade out animation
 */
export const poweredByTextMoveUpFadeOut = {
	'0%': {
		transform: 'scale(0.75)',
		top: 'calc(100dvh - 55dvh - 12px)',
		opacity: 1,
	},
	'100%': {
		transform: 'scale(0.75) translateY(-20px)',
		top: 'calc(100dvh - 55dvh - 12px)',
		opacity: 0,
	},
};

/**
 * Powered by text styles
 */
export const poweredByTextStyles = css({
	whiteSpace: 'nowrap',
});

/**
 * Headout logo/brand styles
 */
export const headoutBrandStyles = css({
	width: '150px',

	'@media (max-width: 768px)': {
		width: '118px',
	},
});

export const curatedExperiencesTextAnimation = css({
	animation:
		'scaleUpFadeInFromBottom 500ms cubic-bezier(0.7, 0, 0.3, 1) 3650ms forwards, curatedExperiencesTextFadeOut 350ms cubic-bezier(0.7, 0, 0.3, 1) 7150ms forwards',
});

export const worldwideExperiencesTextAnimation = css({
	animation:
		'scaleUpFadeInFromBottom 500ms cubic-bezier(0.7, 0, 0.3, 1) 5700ms forwards, scaleDownFadeOut 500ms cubic-bezier(0.7, 0, 0.3, 1) 9700ms forwards',
});

/**
 * Curated experiences text styles
 */
export const curatedExperiencesTextStyles = css({
	position: 'absolute',
	width: '410px',
	opacity: 0,
	textAlign: 'center !important',

	'@media (max-width: 768px)': {
		width: '315px',
	},
});

/**
 *  'curated Experiences' Text scale up and fade in animation - 3rd animation
 */
export const scaleUpFadeInFromBottom = {
	'0%': {
		transform: 'scale(0.8) translateY(30px)',
		opacity: 0,
	},
	'100%': {
		transform: 'scale(1) translateY(0)',
		opacity: 1,
	},
};

export const scaleDownFadeOut = {
	'0%': {
		transform: 'scale(1)',
		opacity: 1,
	},
	'100%': {
		transform: 'scale(0.8)',
		opacity: 0,
	},
};

/**
 * Curated experiences text fade out animation
 */
export const curatedExperiencesTextFadeOut = {
	'0%': {
		transform: 'scale(1) translateY(0)',
		opacity: 1,
	},
	'100%': {
		transform: 'scale(0.8) translateY(-50px)',
		opacity: 0,
	},
};

/**
 * Trusted by text styles
 */
export const trustedByTextStyles = css({
	position: 'absolute',
	width: '440px',
	opacity: 0,
	textAlign: 'center !important',

	animation:
		'trustedByTextSlideUpFadeIn 500ms cubic-bezier(0.7, 0, 0.3, 1) 7150ms forwards, trustedByTextScaleDownFadeOut 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',

	'@media (max-width: 768px)': {
		width: '314px',
	},
});

/**
 * Trusted by text slide up and fade in animation
 */
export const trustedByTextSlideUpFadeIn = {
	'0%': {
		transform: 'scale(0.8) translateY(55px)',
		opacity: 0,
	},
	'100%': {
		transform: 'scale(1) translateY(-10px)',
		opacity: 1,
	},
};

/**
 * Trusted by text scale down and fade out animation
 */
export const trustedByTextScaleDownFadeOut = {
	'0%': {
		transform: 'scale(1) translateY(-10px)',
		opacity: 1,
	},
	'100%': {
		transform: 'scale(0.5) translateY(-10px)',
		opacity: 0,
	},
};

export const upcomingExperienceMessageWrapperAnimation = css({
	opacity: 0,
	animation:
		'upcomingExperienceMessageTextSlideUpFadeIn 500ms cubic-bezier(0.7, 0, 0.3, 1) 9750ms forwards',
});

/**
 * Upcoming experience message text slide up and fade in animation
 */
export const upcomingExperienceMessageTextSlideUpFadeIn = {
	'0%': {
		transform: 'translateY(170px) scale(0.8)',
		opacity: 0,
	},
	'100%': {
		transform: 'translateY(0) scale(1)',
		opacity: 1,
	},
};
