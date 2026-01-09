import { defineKeyframes } from '@pandacss/dev';

import { css } from '@headout/pixie/css';

import {
	globalExperiencesIconFlip,
	globalExperiencesIconSlideUp,
	globalExperiencesIconSlideUpAgain,
	landmarkBuildingsIconFlip,
	landmarkBuildingsIconSlideDown,
	landmarkBuildingsIconSlideUp,
	lovedExperiencesIconFlip,
	lovedExperiencesIconMergeToCenter,
	lovedExperiencesIconSlideUp,
	starRatingIconFlip,
	starRatingIconMergeToCenter,
	starRatingIconSlideDown,
	travelDestinationsIconFlip,
	travelDestinationsIconSlideDown,
	travelDestinationsIconSlideUp,
	userIconFlip,
	userIconMergeToCenter,
	userIconSlideDown,
	walletPaymentGlobalExperiencesIconMergeToCenter,
	walletPaymentLandmarkBuildingsIconMergeToCenter,
	walletPaymentTravelDestinationsIconMergeToCenter,
	walletPaymentTravelDestinationsIconMergeToCenterForMobile,
} from './components/brandingAssets/style';
import {
	curatedExperiencesTextFadeOut,
	poweredByTextMoveUpFadeOut,
	poweredByTextSlideDownAndScaleDown,
	scaleDownFadeOut,
	scaleUpFadeInFromBottom,
	standardPaymentThisExperienceTextFadeOut,
	standardPaymentThisExperienceTextSlideUpFadeIn,
	trustedByTextScaleDownFadeOut,
	trustedByTextSlideUpFadeIn,
	upcomingExperienceMessageTextSlideUpFadeIn,
	walletPaymentThisExperienceTextSlideDownFadeIn,
} from './components/brandingContent/style';
import {
	successIconScaleDownFadeOut,
	successIconScaleUpFadeIn,
} from './components/paymentConfirmationCard/style';

/**
 * Safe area inset styles for iOS Safari
 * Handles notch, home indicator, and browser chrome
 * Requires viewport-fit=cover in the viewport meta tag
 */
export const safeAreaInsetStyles: React.CSSProperties = {
	paddingTop: 'env(safe-area-inset-top)',
	paddingBottom: 'env(safe-area-inset-bottom)',
	paddingLeft: 'env(safe-area-inset-left)',
	paddingRight: 'env(safe-area-inset-right)',
	boxSizing: 'border-box',
};

// Main container styles
export const containerStyles = css({
	position: 'absolute',
	top: 0,
	left: 0,
	right: 0,
	bottom: 0,
	minHeight: '100dvh',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	zIndex: 2,
});

// Payment text container styles
export const paymentTextContainerStyles = css({
	overflow: 'visible',
	whiteSpace: 'nowrap',
	opacity: 1,
});

// Shine effect overlay
export const shineOverlayStyles = css({
	position: 'absolute',
	top: 0,
	left: 0,
	right: 0,
	bottom: 0,
	background:
		'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.15) 25%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0.15) 75%, transparent 100%)',
	backgroundSize: '200% 100%',
	backgroundRepeat: 'no-repeat',
	animation:
		'paymentInProgressTextShineWave 2800ms cubic-bezier(0, 0, 0.3, 1) 500ms infinite',
	pointerEvents: 'none',
	zIndex: 1,
});

// Logo shine effect overlay
export const logoShineOverlayStyles = css({
	position: 'absolute',
	top: 0,
	left: 0,
	right: 0,
	bottom: 0,
	background:
		'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.15) 25%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0.15) 75%, transparent 100%)',
	backgroundSize: '200% 100%',
	backgroundRepeat: 'no-repeat',
	animation:
		'paymentInProgressTextShineWave 1800ms cubic-bezier(0, 0, 0.3, 1) 0ms infinite',
	pointerEvents: 'none',
	zIndex: 1,
});

/*
 * Payment in progress Text shine wave animation
 */
export const paymentInProgressTextShineWave = {
	'0%': {
		backgroundPosition: '200% 0',
	},
	'83.33%': {
		backgroundPosition: '-200% 0',
	},
	'100%': {
		backgroundPosition: '-200% 0',
	},
};

/**
 * Payment in progress Text slide up scale down animation
 */
export const paymentInProgressSlideUpScaleDown = {
	'0%': {
		transform: 'translate(-50%, -50%) scale(1)',
		opacity: 1,
	},
	'100%': {
		transform: 'translate(-50%, calc(-50dvh + 52px)) scale(0.8)',
		opacity: 0.7,

		'@media (max-width: 768px)': {
			opacity: 0.6,
		},
	},
};

/**
 * Loader fade out animation
 */
export const loaderFadeOut = {
	'0%': {
		opacity: 1,
	},
	'100%': {
		opacity: 0.6,

		'@media (max-width: 768px)': {
			opacity: 0.5,
		},
	},
};

/**
 * Payment in progress Text move up and fade out animation
 */
export const paymentTextMoveUpFadeOut = {
	'0%': {
		transform: 'translate(-50%, calc(-50dvh + 52px)) scale(0.8)',
		opacity: 0.6,
	},
	'100%': {
		transform: 'translate(-50%, calc(-50dvh + 37px)) scale(0.8)',
		opacity: 0,
	},
};

/**
 * Continuous gradient animation - shifts the orbs to opposite corners
 */
export const gradientShift = {
	'0%': {
		backgroundPosition: '0% 50%',
	},
	'50%': {
		backgroundPosition: '100% 50%',
	},
	'100%': {
		backgroundPosition: '0% 50%',
	},
};

/**
 * Animated gradient background styles
 * Uses safe-area-inset-bottom to respect browser chrome on iOS Safari
 */
export const gradientBackgroundStyles = css({
	position: 'fixed',
	bottom: 'env(safe-area-inset-bottom, 0px)',
	left: 0,
	right: 0,
	height: '200px',
	background:
		'linear-gradient(135deg, #FFE5E5 0%, #F0E6FF 25%, #FFE5E5 50%, #F0E6FF 75%, #FFE5E5 100%)',
	backgroundSize: '400% 400%',
	animation: 'gradientShift 3000ms cubic-bezier(0, 0, 1, 1) infinite',
	zIndex: 1,
	pointerEvents: 'none',
});

// Container styles when success state is active
export const successContainerStyles = css({
	animation:
		'paymentInProgressSlideUpScaleDown 800ms cubic-bezier(0.7, 0, 0.3, 1) forwards, paymentTextMoveUpFadeOut 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',
});

// Loader fade out styles
export const loaderFadeOutStyles = css({
	animation: 'loaderFadeOut 800ms cubic-bezier(0.7, 0, 0.3, 1) forwards',
});

// Spinner loader wrapper styles with purple color
export const loaderWrapperStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	color: 'semantic.text.grey.1',
	width: 'fit-content',
	minHeight: '64px',
	minWidth: '64px',
	overflow: 'visible',
	'& svg': {
		maxWidth: '64px',
		maxHeight: '64px',
		width: '64px',
		height: '64px',
		overflow: 'visible',
	},
	'& svg path': {
		fill: 'currentColor !important',
		stroke: 'currentColor !important',
	},
});

export const verificationPageKeyframeTokens = defineKeyframes({
	standardPaymentThisExperienceTextSlideUpFadeIn,
	paymentInProgressTextShineWave,
	paymentInProgressSlideUpScaleDown,
	loaderFadeOut,
	paymentTextMoveUpFadeOut,
	gradientShift,
	scaleUpFadeInFromBottom,
	curatedExperiencesTextFadeOut,
	standardPaymentThisExperienceTextFadeOut,
	walletPaymentThisExperienceTextSlideDownFadeIn,
	poweredByTextSlideDownAndScaleDown,
	poweredByTextMoveUpFadeOut,
	...landmarkBuildingsIconSlideUp,
	...landmarkBuildingsIconSlideDown,
	...landmarkBuildingsIconFlip,
	...userIconFlip,
	...userIconSlideDown,
	...userIconMergeToCenter,
	...travelDestinationsIconSlideUp,
	walletPaymentTravelDestinationsIconMergeToCenter,
	walletPaymentTravelDestinationsIconMergeToCenterForMobile,
	walletPaymentLandmarkBuildingsIconMergeToCenter,
	walletPaymentGlobalExperiencesIconMergeToCenter,
	scaleDownFadeOut,
	...travelDestinationsIconSlideDown,
	trustedByTextSlideUpFadeIn,
	trustedByTextScaleDownFadeOut,
	...travelDestinationsIconFlip,
	...lovedExperiencesIconFlip,
	...lovedExperiencesIconSlideUp,
	...lovedExperiencesIconMergeToCenter,
	...globalExperiencesIconSlideUp,
	...globalExperiencesIconSlideUpAgain,
	...globalExperiencesIconFlip,
	...starRatingIconFlip,
	...starRatingIconSlideDown,
	...starRatingIconMergeToCenter,
	successIconScaleUpFadeIn,
	successIconScaleDownFadeOut,
	upcomingExperienceMessageTextSlideUpFadeIn,
});
