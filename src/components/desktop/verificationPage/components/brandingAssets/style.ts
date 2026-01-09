import { css } from '@headout/pixie/css';

export const iconsStyle = css({
	position: 'absolute',
	// This conflicts with CSS animations, causing double blink in Safari
	transition: 'none !important',
});

/**
 * Standard payment - travel destinations icon slide up styles
 */
export const standardPaymentTravelDestinationsIconSlideUpAnimation = css({
	position: 'absolute',
	opacity: 0,
	animation:
		'travelDestinationsIconSlideDownForDesktop 500ms cubic-bezier(0.7, 0, 0.3, 1) 3650ms forwards, travelDestinationsIconSlideUpForDesktop 3000ms cubic-bezier(0.7, 0, 0.3, 1) 4150ms forwards, travelDestinationsIconFlipForDesktop 250ms cubic-bezier(0.7, 0, 0.3, 1) 7150ms forwards',

	'@media (max-width: 768px)': {
		animation:
			'travelDestinationsIconSlideDownForMobile 500ms cubic-bezier(0.7, 0, 0.3, 1) 3650ms forwards, travelDestinationsIconSlideUpForMobile 3000ms cubic-bezier(0.7, 0, 0.3, 1) 4150ms forwards, travelDestinationsIconFlipForMobile 250ms cubic-bezier(0.7, 0, 0.3, 1) 7150ms forwards',
	},
});

/**
 * Wallet payment - travel destinations icon slide up styles
 */
export const walletPaymentTravelDestinationsIconSlideUpAnimation = css({
	position: 'absolute',
	opacity: 0,
	animation:
		'travelDestinationsIconSlideDownForDesktop 500ms cubic-bezier(0.7, 0, 0.3, 1) 5700ms forwards, travelDestinationsIconSlideUpForDesktop 3000ms cubic-bezier(0.7, 0, 0.3, 1) 6700ms forwards, walletPaymentTravelDestinationsIconMergeToCenter 500ms cubic-bezier(0.7, 0, 0.3, 1) 9700ms forwards',

	'@media (max-width: 768px)': {
		animation:
			'travelDestinationsIconSlideDownForMobile 500ms cubic-bezier(0.7, 0, 0.3, 1) 5700ms forwards, travelDestinationsIconSlideUpForMobile 3000ms cubic-bezier(0.7, 0, 0.3, 1) 6700ms forwards, walletPaymentTravelDestinationsIconMergeToCenterForMobile 500ms cubic-bezier(0.7, 0, 0.3, 1) 9700ms forwards',
	},
});

/**
 * Star rating icon slide up styles
 */
export const lovedExperiencesIconAnimation = css({
	position: 'absolute',
	opacity: 0,
	animation:
		'lovedExperiencesIconFlipForDesktop 250ms cubic-bezier(0.7, 0, 0.3, 1) 7400ms forwards, lovedExperiencesIconSlideUpForDesktop 3000ms cubic-bezier(0.7, 0, 0.3, 1) 7650ms forwards, lovedExperiencesIconMergeToCenterForDesktop 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',

	'@media (max-width: 768px)': {
		animation:
			'lovedExperiencesIconFlipForMobile 250ms cubic-bezier(0.7, 0, 0.3, 1) 7400ms forwards, lovedExperiencesIconSlideUpForMobile 3000ms cubic-bezier(0.7, 0, 0.3, 1) 7650ms forwards, lovedExperiencesIconMergeToCenterForMobile 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',
	},
});

/**
 * Standard payment - landmark buildings icon slide up styles
 */
export const standardPaymentLandmarkBuildingsIconAnimation = css({
	position: 'absolute',
	opacity: 0,
	animation:
		'landmarkBuildingsIconSlideUpForDesktop 500ms cubic-bezier(0.7, 0, 0.3, 1) 3650ms forwards, landmarkBuildingsIconSlideDownForDesktop 3000ms cubic-bezier(0.7, 0, 0.3, 1) 4150ms forwards, landmarkBuildingsIconFlipForDesktop 250ms cubic-bezier(0.7, 0, 0.3, 1) 7150ms forwards',

	'@media (max-width: 768px)': {
		animation:
			'landmarkBuildingsIconSlideUpForMobile 500ms cubic-bezier(0.7, 0, 0.3, 1) 3650ms forwards, landmarkBuildingsIconSlideDownForMobile 3000ms cubic-bezier(0.7, 0, 0.3, 1) 4150ms forwards, landmarkBuildingsIconFlipForMobile 250ms cubic-bezier(0.7, 0, 0.3, 1) 7150ms forwards',
	},
});

/**
 * Wallet payment - landmark buildings icon slide up styles
 */
export const walletPaymentLandmarkBuildingsIconAnimation = css({
	position: 'absolute',
	opacity: 0,
	animation:
		'landmarkBuildingsIconSlideUpForDesktop 500ms cubic-bezier(0.7, 0, 0.3, 1) 5700ms forwards, landmarkBuildingsIconSlideDownForDesktop 3000ms cubic-bezier(0.7, 0, 0.3, 1) 6700ms forwards, walletPaymentLandmarkBuildingsIconMergeToCenter 500ms cubic-bezier(0.7, 0, 0.3, 1) 9700ms forwards',

	'@media (max-width: 768px)': {
		animation:
			'landmarkBuildingsIconSlideUpForMobile 500ms cubic-bezier(0.7, 0, 0.3, 1) 5700ms forwards, landmarkBuildingsIconSlideDownForMobile 3000ms cubic-bezier(0.7, 0, 0.3, 1) 6700ms forwards, walletPaymentLandmarkBuildingsIconMergeToCenter 500ms cubic-bezier(0.7, 0, 0.3, 1) 9700ms forwards',
	},
});

/**
 * Star rating icon slide up styles
 */
export const userIconSlideUpAnimation = css({
	position: 'absolute',
	opacity: 0,
	animation:
		'userIconFlipForDesktop 250ms cubic-bezier(0.7, 0, 0.3, 1) 7400ms forwards, userIconSlideDownForDesktop 3000ms cubic-bezier(0.7, 0, 0.3, 1) 7650ms forwards, userIconMergeToCenterForDesktop 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',

	'@media (max-width: 768px)': {
		animation:
			'userIconFlipForMobile 250ms cubic-bezier(0.7, 0, 0.3, 1) 7400ms forwards, userIconSlideDownForMobile 3000ms cubic-bezier(0.7, 0, 0.3, 1) 7650ms forwards, userIconMergeToCenterForMobile 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',
	},
});

/**
 * Standard payment - global experiences icon slide up styles
 */
export const standardPaymentGlobalExperiencesIconSlideUpAnimation = css({
	position: 'absolute',
	opacity: 0,
	animation:
		'globalExperiencesIconSlideUpForDesktop 500ms cubic-bezier(0.7, 0, 0.3, 1) 3650ms forwards, globalExperiencesIconSlideUpAgainForDesktop 3000ms cubic-bezier(0.7, 0, 0.3, 1) 4150ms forwards, globalExperiencesIconFlipForDesktop 250ms cubic-bezier(0.7, 0, 0.3, 1) 7150ms forwards',

	'@media (max-width: 768px)': {
		animation:
			'globalExperiencesIconSlideUpForMobile 500ms cubic-bezier(0.7, 0, 0.3, 1) 3650ms forwards, globalExperiencesIconSlideUpAgainForMobile 3000ms cubic-bezier(0.7, 0, 0.3, 1) 4150ms forwards, globalExperiencesIconFlipForMobile 250ms cubic-bezier(0.7, 0, 0.3, 1) 7150ms forwards',
	},
});

/**
 * Wallet payment - global experiences icon slide up styles
 */
export const walletPaymentGlobalExperiencesIconSlideUpAnimation = css({
	position: 'absolute',
	opacity: 0,
	animation:
		'globalExperiencesIconSlideUpForDesktop 500ms cubic-bezier(0.7, 0, 0.3, 1) 5700ms forwards, globalExperiencesIconSlideUpAgainForDesktop 3000ms cubic-bezier(0.7, 0, 0.3, 1) 6700ms forwards, walletPaymentGlobalExperiencesIconMergeToCenter 500ms cubic-bezier(0.7, 0, 0.3, 1) 9700ms forwards',

	'@media (max-width: 768px)': {
		animation:
			'globalExperiencesIconSlideUpForMobile 500ms cubic-bezier(0.7, 0, 0.3, 1) 5700ms forwards, globalExperiencesIconSlideUpAgainForMobile 3000ms cubic-bezier(0.7, 0, 0.3, 1) 6700ms forwards, walletPaymentGlobalExperiencesIconMergeToCenter 500ms cubic-bezier(0.7, 0, 0.3, 1) 9700ms forwards',
	},
});

/**
 * Star rating icon slide up styles
 */
export const starRatingIconSlideUpAnimation = css({
	position: 'absolute',
	opacity: 0,
	animation:
		'starRatingIconFlipForDesktop 250ms cubic-bezier(0.7, 0, 0.3, 1) 7400ms forwards, starRatingIconSlideDownForDesktop 3000ms cubic-bezier(0.7, 0, 0.3, 1) 7650ms forwards, starRatingIconMergeToCenterForDesktop 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',

	'@media (max-width: 768px)': {
		animation:
			'starRatingIconFlipForMobile 250ms cubic-bezier(0.7, 0, 0.3, 1) 7400ms forwards, starRatingIconSlideDownForMobile 3000ms cubic-bezier(0.7, 0, 0.3, 1) 7650ms forwards, starRatingIconMergeToCenterForMobile 600ms cubic-bezier(0.7, 0, 0.3, 1) 10650ms forwards',
	},
});

/**
 * Landmark buildings icon slide up animation
 */
export const travelDestinationsIconSlideDownForDesktop = {
	'0%': {
		top: '10px',
		left: '60px',
		opacity: 0,
		scale: '0.6',
	},
	'100%': {
		top: '90px',
		left: '76px',
		opacity: 1,
		scale: '1',
	},
};

/**
 * Landmark buildings icon slide up animation
 */
export const travelDestinationsIconSlideDownForMobile = {
	'0%': {
		top: '25px',
		left: '90px',
		opacity: 0,
		scale: '0.6',
	},
	'100%': {
		top: '90px',
		left: '60px',
		opacity: 1,
		scale: '1',
	},
};

export const travelDestinationsIconSlideDown = {
	travelDestinationsIconSlideDownForDesktop,
	travelDestinationsIconSlideDownForMobile,
};

/**
 * Landmark buildings icon slide up animation
 */
export const travelDestinationsIconSlideUpForDesktop = {
	'0%': {
		top: '90px',
		left: '76px',
		opacity: 1,
	},
	'100%': {
		top: '77px',
		left: '76px',
		opacity: 1,
	},
};

/**
 * Landmark buildings icon slide up animation
 */
export const travelDestinationsIconSlideUpForMobile = {
	'0%': {
		top: '90px',
		left: '60px',
		opacity: 1,
	},
	'100%': {
		top: '60px',
		left: '60px',
		opacity: 1,
	},
};

export const travelDestinationsIconSlideUp = {
	travelDestinationsIconSlideUpForDesktop,
	travelDestinationsIconSlideUpForMobile,
};

/**
 * Travel destinations icon flip animation for desktop
 */
export const travelDestinationsIconFlipForDesktop = {
	'0%': {
		top: '77px',
		opacity: 1,
		left: '76px',
		transform: 'rotateY(0deg)',
	},
	'100%': {
		top: '77px',
		opacity: 0,
		left: '76px',
		transform: 'rotateY(90deg)',
	},
};

/**
 * Travel destinations icon flip animation for mobile
 */
export const travelDestinationsIconFlipForMobile = {
	'0%': {
		top: '60px',
		opacity: 1,
		left: '60px',
		transform: 'rotateY(0deg)',
	},
	'100%': {
		top: '58px',
		opacity: 0,
		left: '60px',
		transform: 'rotateY(90deg)',
	},
};

export const travelDestinationsIconFlip = {
	travelDestinationsIconFlipForDesktop,
	travelDestinationsIconFlipForMobile,
};

export const walletPaymentTravelDestinationsIconMergeToCenter = {
	'0%': {
		top: '77px',
		left: '76px',
		opacity: 1,
		transform: 'rotateY(0deg)',
	},
	'30%': {
		opacity: 0.2,
	},
	'60%': {
		top: 'calc(50% + 15px)',
		left: 'calc(50% - 24px)',
		transform: 'translate(-50%, -50%) rotateY(90deg)',
		opacity: 0.2,
	},
	'100%': {
		top: '0',
		left: '50%',
		transform: 'translate(-50%, -50%) rotateY(180deg)',
		opacity: 0,
	},
};

export const walletPaymentTravelDestinationsIconMergeToCenterForMobile = {
	'0%': {
		top: '60px',
		left: '60px',
		opacity: 1,
		transform: 'rotateY(0deg)',
	},
	'30%': {
		opacity: 0.2,
	},
	'60%': {
		top: 'calc(50% + 15px)',
		left: 'calc(50% - 24px)',
		transform: 'translate(-50%, -50%) rotateY(90deg)',
		opacity: 0.2,
	},
	'100%': {
		top: '0',
		left: '50%',
		transform: 'translate(-50%, -50%) rotateY(180deg)',
		opacity: 0,
	},
};

/**
 * Loved experiences icon flip animation for desktop
 */
export const lovedExperiencesIconFlipForDesktop = {
	'0%': {
		top: '77px',
		left: '76px',
		opacity: 0,
		transform: 'rotateY(90deg)',
	},
	'100%': {
		top: '77px',
		left: '82px',
		opacity: 1,
		transform: 'rotateY(0deg)',
	},
};

/**
 * Loved experiences icon flip animation for mobile
 */
export const lovedExperiencesIconFlipForMobile = {
	'0%': {
		top: '58px',
		left: '70px',
		opacity: 0,
		transform: 'rotateY(90deg)',
	},
	'100%': {
		top: '55px',
		left: '70px',
		opacity: 1,
		transform: 'rotateY(0deg)',
	},
};

/**
 * Loved experiences icon flip animation
 */
export const lovedExperiencesIconFlip = {
	lovedExperiencesIconFlipForDesktop,
	lovedExperiencesIconFlipForMobile,
};

/**
 * Loved experiences icon slide up animation for desktop
 */
export const lovedExperiencesIconSlideUpForDesktop = {
	'0%': {
		top: '77px',
		left: '82px',
		opacity: 1,
	},
	'100%': {
		top: '55px',
		left: '82px',
		opacity: 1,
	},
};

/**
 * Loved experiences icon slide up animation for mobile
 */
export const lovedExperiencesIconSlideUpForMobile = {
	'0%': {
		top: '55px',
		left: '70px',
		opacity: 1,
	},
	'100%': {
		top: '50px',
		left: '70px',
		opacity: 1,
	},
};

/**
 * Loved experiences icon slide up animation
 */
export const lovedExperiencesIconSlideUp = {
	lovedExperiencesIconSlideUpForDesktop,
	lovedExperiencesIconSlideUpForMobile,
};

/**
 * Loved experiences icon merge to center animation for desktop
 */
export const lovedExperiencesIconMergeToCenterForDesktop = {
	'0%': {
		top: '55px',
		left: '82px',
		opacity: 1,
	},
	'100%': {
		top: '0px',
		left: '50%',
		transform: 'translate(-50%, -50%)',
		opacity: 0,
	},
};

/**
 * Loved experiences icon merge to center animation for mobile
 */
export const lovedExperiencesIconMergeToCenterForMobile = {
	'0%': {
		top: '50px',
		left: '70px',
		opacity: 1,
	},
	'100%': {
		top: '0px',
		left: '50%',
		transform: 'translate(-50%, -50%)',
		opacity: 0,
	},
};

/**
 * Loved experiences icon merge to center animation
 */
export const lovedExperiencesIconMergeToCenter = {
	lovedExperiencesIconMergeToCenterForDesktop,
	lovedExperiencesIconMergeToCenterForMobile,
};

/**
 * Landmark buildings icon slide up animation for desktop
 */
export const landmarkBuildingsIconSlideUpForDesktop = {
	'0%': {
		bottom: '10px',
		left: '60px',
		opacity: 0,
		scale: '0.6',
	},
	'100%': {
		bottom: '95px',
		left: '0px',
		opacity: 1,
		scale: '1',
	},
};

/**
 * Landmark buildings icon slide up animation for mobile
 */
export const landmarkBuildingsIconSlideUpForMobile = {
	'0%': {
		bottom: '10px',
		left: '60px',
		opacity: 0,
		scale: '0.6',
	},
	'100%': {
		bottom: '75px',
		left: '15px',
		opacity: 1,
		scale: '1',
	},
};

export const landmarkBuildingsIconSlideUp = {
	landmarkBuildingsIconSlideUpForDesktop,
	landmarkBuildingsIconSlideUpForMobile,
};

/**
 * Landmark buildings icon slide down animation
 */
export const landmarkBuildingsIconSlideDownForDesktop = {
	'0%': {
		bottom: '95px',
		opacity: 1,
	},
	'100%': {
		bottom: '70px',
		opacity: 1,
	},
};

/**
 * Landmark buildings icon slide down animation
 */
export const landmarkBuildingsIconSlideDownForMobile = {
	'0%': {
		bottom: '75px',
		opacity: 1,
	},
	'100%': {
		bottom: '65px',
		opacity: 1,
	},
};

export const landmarkBuildingsIconSlideDown = {
	landmarkBuildingsIconSlideDownForDesktop,
	landmarkBuildingsIconSlideDownForMobile,
};

/**
 * Wallet payment - landmark buildings icon merge to center animation
 */
export const walletPaymentLandmarkBuildingsIconMergeToCenter = {
	'0%': {
		bottom: '65px',
		left: '15px',
		opacity: 1,
		transform: 'rotateY(0deg)',
	},
	'30%': {
		opacity: 0.2,
	},
	'60%': {
		bottom: 'calc(50% - 15px)',
		left: 'calc(50% - 10px)',
		transform: 'translate(-50%, 50%) rotateY(90deg)',
		opacity: 0.2,
	},
	'100%': {
		bottom: '50%',
		left: '50%',
		transform: 'translate(-50%, 50%) rotateY(180deg)',
		opacity: 0,
	},
};

/**
 * Landmark buildings icon flip animation for desktop
 */
export const landmarkBuildingsIconFlipForDesktop = {
	'0%': {
		opacity: 1,
		transform: 'rotateY(0deg)',
		bottom: '70px',
		left: '0px',
	},
	'100%': {
		opacity: 0,
		bottom: '70px',
		left: '0px',
		transform: 'rotateY(90deg)',
	},
};

/**
 * Landmark buildings icon flip animation for mobile
 */
export const landmarkBuildingsIconFlipForMobile = {
	'0%': {
		opacity: 1,
		transform: 'rotateY(0deg)',
		bottom: '65px',
		left: '15px',
	},
	'100%': {
		opacity: 0,
		bottom: '65px',
		left: '15px',
		transform: 'rotateY(90deg)',
	},
};

/**
 * Landmark buildings icon flip animation
 */
export const landmarkBuildingsIconFlip = {
	landmarkBuildingsIconFlipForDesktop,
	landmarkBuildingsIconFlipForMobile,
};

/**
 * User icon flip animation for desktop
 */
export const userIconFlipForDesktop = {
	'0%': {
		opacity: 0,
		bottom: '75px',
		transform: 'rotateY(90deg)',
		left: '0px',
	},
	'100%': {
		bottom: '75px',
		opacity: 1,
		left: '0px',
		transform: 'rotateY(0deg)',
	},
};

/**
 * User icon flip animation for mobile
 */
export const userIconFlipForMobile = {
	'0%': {
		opacity: 0,
		transform: 'rotateY(90deg)',
		bottom: '65px',
		left: '15px',
	},
	'100%': {
		opacity: 1,
		bottom: '65px',
		left: '15px',
		transform: 'rotateY(0deg)',
	},
};

/**
 * User icon flip animation
 */
export const userIconFlip = {
	userIconFlipForDesktop,
	userIconFlipForMobile,
};

/**
 * User icon slide down animation for desktop
 */
export const userIconSlideDownForDesktop = {
	'0%': {
		bottom: '75px',
		left: '0px',
		opacity: 1,
	},
	'100%': {
		bottom: '65px',
		left: '0px',
		opacity: 1,
	},
};

/**
 * User icon slide down animation for mobile
 */
export const userIconSlideDownForMobile = {
	'0%': {
		bottom: '65px',
		left: '15px',
		opacity: 1,
	},
	'100%': {
		bottom: '55px',
		left: '15px',
		opacity: 1,
	},
};

/**
 * User icon slide down animation
 */
export const userIconSlideDown = {
	userIconSlideDownForDesktop,
	userIconSlideDownForMobile,
};

/**
 * User icon merge to center animation for desktop
 */
export const userIconMergeToCenterForDesktop = {
	'0%': {
		bottom: '65px',
		left: '0px',
		opacity: 1,
	},
	'100%': {
		bottom: '50%',
		left: '50%',
		transform: 'translate(-50%, 50%)',
		opacity: 0,
	},
};

/**
 * User icon merge to center animation for mobile
 */
export const userIconMergeToCenterForMobile = {
	'0%': {
		bottom: '55px',
		left: '15px',
		opacity: 1,
	},
	'100%': {
		bottom: '50%',
		left: '50%',
		transform: 'translate(-50%, 50%)',
		opacity: 0,
	},
};

/**
 * User icon merge to center animation
 */
export const userIconMergeToCenter = {
	userIconMergeToCenterForDesktop,
	userIconMergeToCenterForMobile,
};

/**
 * Global experiences icon slide up animation for desktop
 */
export const globalExperiencesIconSlideUpForDesktop = {
	'0%': {
		bottom: '10px',
		right: '60px',
		opacity: 0,
		scale: '0.6',
	},
	'100%': {
		bottom: '70px',
		right: '-15px',
		opacity: 1,
		scale: '1',
	},
};

/**
 * Global experiences icon slide up animation for mobile
 */
export const globalExperiencesIconSlideUpForMobile = {
	'0%': {
		bottom: '10px',
		right: '60px',
		opacity: 0,
		scale: '0.6',
	},
	'100%': {
		bottom: '60px',
		right: '15px',
		opacity: 1,
		scale: '1',
	},
};

/**
 * Global experiences icon slide up animation
 */
export const globalExperiencesIconSlideUp = {
	globalExperiencesIconSlideUpForDesktop,
	globalExperiencesIconSlideUpForMobile,
};

/**
 * Global experiences icon slide up again animation for desktop
 */
export const globalExperiencesIconSlideUpAgainForDesktop = {
	'0%': {
		bottom: '70px',
		opacity: 1,
	},
	'100%': {
		bottom: '82px',
		opacity: 1,
	},
};

/**
 * Global experiences icon slide up again animation for mobile
 */
export const globalExperiencesIconSlideUpAgainForMobile = {
	'0%': {
		bottom: '60px',
		opacity: 1,
	},
	'100%': {
		bottom: '70px',
		opacity: 1,
	},
};

/**
 * Global experiences icon slide up again animation
 */
export const globalExperiencesIconSlideUpAgain = {
	globalExperiencesIconSlideUpAgainForDesktop,
	globalExperiencesIconSlideUpAgainForMobile,
};

/**
 * Global experiences icon merge to center animation
 */
export const walletPaymentGlobalExperiencesIconMergeToCenter = {
	'0%': {
		bottom: '70px',
		right: '15px',
		opacity: 1,
	},
	'30%': {
		opacity: 0.2,
	},
	'60%': {
		bottom: 'calc(50% - 25px)',
		right: 'calc(50% - 10px)',
		transform: 'translate(50%, 50%) rotateY(90deg)',
		opacity: 0.2,
	},
	'100%': {
		bottom: '50%',
		right: '50%',
		transform: 'translate(50%, 50%) rotateY(180deg)',
		opacity: 0,
	},
};

/**
 * Global experiences icon flip animation
 */
export const globalExperiencesIconFlipForDesktop = {
	'0%': {
		bottom: '82px',
		opacity: 1,
		transform: 'rotateY(0deg)',
		right: '-15px',
	},
	'100%': {
		bottom: '82px',
		opacity: 0,
		transform: 'rotateY(90deg)',
		right: '-15px',
	},
};

/**
 * Global experiences icon flip animation
 */
export const globalExperiencesIconFlipForMobile = {
	'0%': {
		bottom: '70px',
		opacity: 1,
		transform: 'rotateY(0deg)',
		right: '15px',
	},
	'100%': {
		bottom: '65px',
		opacity: 0,
		transform: 'rotateY(90deg)',
		right: '15px',
	},
};

/**
 * Global experiences icon flip animation
 */
export const globalExperiencesIconFlip = {
	globalExperiencesIconFlipForDesktop,
	globalExperiencesIconFlipForMobile,
};

/**
 * Star rating icon flip animation for desktop
 */
export const starRatingIconFlipForDesktop = {
	'0%': {
		bottom: '82px',
		opacity: 0,
		transform: 'rotateY(90deg)',
		right: '-15px',
	},
	'100%': {
		bottom: '82px',
		opacity: 1,
		transform: 'rotateY(0deg)',
		right: '-15px',
	},
};

/**
 * Star rating icon flip animation for mobile
 */
export const starRatingIconFlipForMobile = {
	'0%': {
		bottom: '65px',
		opacity: 0,
		transform: 'rotateY(90deg)',
		right: 0,
	},
	'100%': {
		bottom: '65px',
		opacity: 1,
		transform: 'rotateY(0deg)',
		right: 0,
	},
};

/**
 * Star rating icon flip animation
 */
export const starRatingIconFlip = {
	starRatingIconFlipForDesktop,
	starRatingIconFlipForMobile,
};

export const starRatingIconSlideDownForDesktop = {
	'0%': {
		bottom: '82px',
		right: '-15px',
		opacity: 1,
	},
	'100%': {
		bottom: '70px',
		right: '-15px',
		opacity: 1,
	},
};

export const starRatingIconSlideDownForMobile = {
	'0%': {
		bottom: '65px',
		right: 0,
		opacity: 1,
	},
	'100%': {
		bottom: '55px',
		right: '10px',
		opacity: 1,
	},
};

export const starRatingIconSlideDown = {
	starRatingIconSlideDownForDesktop,
	starRatingIconSlideDownForMobile,
};

export const starRatingIconMergeToCenterForDesktop = {
	'0%': {
		bottom: '70px',
		right: '-15px',
		opacity: 1,
	},
	'100%': {
		bottom: '50%',
		right: '50%',
		transform: 'translate(50%, 50%)',
		opacity: 0,
	},
};

export const starRatingIconMergeToCenterForMobile = {
	'0%': {
		bottom: '55px',
		right: '10px',
		opacity: 1,
	},
	'100%': {
		bottom: '50%',
		right: '50%',
		transform: 'translate(50%, 50%)',
		opacity: 0,
	},
};

export const starRatingIconMergeToCenter = {
	starRatingIconMergeToCenterForDesktop,
	starRatingIconMergeToCenterForMobile,
};
