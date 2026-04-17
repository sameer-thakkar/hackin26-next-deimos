import { css, sva } from '@headout/pixie/css';

export const globalReviewSectionStyles = sva({
	slots: [
		'container',
		'reviewsGridDesktop',
		'reviewCardWrapper',
		'reviewsSection',
		'swiperContainer',
		'leftCol',
		'blobContainer',
		'leftGradient',
		'rightGradient',
		'headingContainerDesktop',
		'headingText',
		'carouselControls',
		'arrowButton',
		'lottieContainerDesktop',
		'reviewsGridMobile',
		'gradientBackground',
		'headingContainerMobile',
		'blobSvg',
		'lottieContainerMobile',
		'skeletonContainer',
		'reviewCardWrapper',
	],
	base: {
		container: {
			position: 'relative',
			width: '100%',
			backgroundColor: '#130d1a',
			overflow: 'hidden',
		},
		reviewsGridDesktop: {
			position: 'relative',
			display: 'flex',
			zIndex: 1,
			paddingLeft: 'space.96',
			maxHeight: '100%',
			overflowX: 'visible',
			overflowY: 'visible',
		},
		reviewsSection: {
			position: 'relative',
			flex: 1,
			overflow: 'hidden',
			height: '100%',
			paddingTop: '[3.75rem]',
			paddingBottom: '[3.75rem]',
			zIndex: 1,
			_mobile: {
				paddingTop: '[0px]',
			},
		},
		swiperContainer: {
			width: '100%',
			height: '100%',
		},
		leftGradient: {
			position: 'absolute',
			// leftCol width (25.625rem) + grid padding (96px) - half gradient width (307px / 2)
			// Centers gradient on the left edge of the reviews section
			left: '[calc(25.625rem + 96px - 153.5px)]',
			top: '[0]',
			bottom: '[0]',
			width: '[307px]',
			height: '100%',
			pointerEvents: 'none',
			zIndex: '[100]',
			opacity: 'opacity.100',
			display: 'flex',
			alignItems: 'stretch',
			'& svg': {
				width: '100%',
				height: '100%',
				objectFit: 'cover',
			},
			_desktop: {
				display: 'flex',
			},
			_mobile: {
				display: 'none',
			},
		},
		rightGradient: {
			position: 'absolute',
			right: '[0]',
			top: '[0]',
			bottom: '[0]',
			width: '[200px]',
			background:
				'[linear-gradient(90deg, rgba(19, 13, 26, 0) 0%, rgba(19, 13, 26, 1) 100%)]',
			pointerEvents: 'none',
			zIndex: '[100]',
			_desktop: {
				display: 'block',
			},
			_mobile: {
				display: 'none',
			},
		},
		leftCol: {
			display: 'grid',
			gridTemplateRows: '16.25rem 1fr',
			gridTemplateColumns: '25.625rem',
			gridTemplateAreas: '"heading" "controls"',
			paddingY: '[3.75rem]',
			height: '100%',
			position: 'relative',
			zIndex: 1,
		},
		blobContainer: {
			position: 'absolute',
			left: 0,
			top: 0,
			right: 0,
			bottom: 0,
			overflow: 'hidden',
			zIndex: 0,
			pointerEvents: 'none',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			'& svg': {
				width: '100%',
				height: '100%',
				minWidth: '100%',
				minHeight: '100%',
			},
		},
		blobSvg: {
			minWidth: '100%',
			minHeight: '100%',
		},
		headingContainerDesktop: {
			width: '100%',
			maxWidth: '24.375rem',
			gridArea: 'heading',
			alignSelf: 'flex-end',
			'& h2': {
				color: 'core.primary.white',
				fontFamily: 'font.family.hd',
				fontSize: 'font.size.48',
				fontWeight: 'font.weight.500',
				fontStyle: 'normal',
				fontFeatureSettings: 'normal',
				lineHeight: 'lh.54',
				letterSpacing: 'ls.4',
			},
			'& svg': {
				display: 'inline-block',
				maxWidth: '2.625rem',
				marginLeft: 'space.10',
			},
		},
		headingText: {
			color: 'core.primary.white',
			fontFamily: 'font.family.hd',
			fontSize: 'font.size.48',
			fontWeight: 'font.weight.500',
			fontStyle: 'normal',
			fontFeatureSettings: 'normal',
			lineHeight: 'lh.54',
			letterSpacing: 'ls.6',
			maxWidth: '100%',
			overflowWrap: 'break-word',
			// Prefer balanced line breaks when the container width forces wrapping
			textWrap: 'balance',
		},
		lottieContainerDesktop: {
			display: 'inline-block',
			maxWidth: '2.625rem',
		},
		reviewsGridMobile: {
			position: 'relative',
			zIndex: 1,
			width: 'auto',
			maxHeight: '100%',
		},
		gradientBackground: {
			position: 'absolute',
			left: 0,
			top: 0,
			right: 0,
			height: '400px',
			zIndex: 0,
			pointerEvents: 'none',
			overflow: 'hidden',
			background: [
				'radial-gradient(250px 250px at 20% 5%, #a0034e 0%, rgba(160, 3, 78, 0.6) 25%, rgba(160, 3, 78, 0.3) 50%, rgba(160, 3, 78, 0) 75%)',
				'radial-gradient(300px 300px at 75% 10%, #a0034e 0%, rgba(160, 3, 78, 0.6) 25%, rgba(160, 3, 78, 0.3) 50%, rgba(160, 3, 78, 0) 75%)',
				'radial-gradient(200px 200px at 50% 0%, #a0034e 0%, rgba(160, 3, 78, 0.5) 30%, rgba(160, 3, 78, 0) 70%)',
			].join(', '),
			filter: 'blur(60px)',
			opacity: 0.3,
		},
		headingContainerMobile: {
			display: 'flex',
			justifyContent: 'space-between',
			alignItems: 'center',
			paddingX: 'space.24',
			marginBottom: 'space.32',
			marginTop: 'space.32',
			'& h1': {
				color: 'core.primary.white',
				fontFamily: 'font.family.ht',
				fontSize: 'font.size.24',
				fontWeight: 'font.weight.600',
				fontStyle: 'normal',
				fontFeatureSettings: 'normal',
				lineHeight: 'lh.28',
				letterSpacing: 'ls.0',
				flex: 1,
				minWidth: 0,
				maxWidth: '100%',
				overflowWrap: 'break-word',
				textWrap: 'balance',
			},
		},
		lottieContainerMobile: {
			display: 'inline-block',
			marginLeft: 'space.10',
			maxWidth: '2.25rem',
			flexShrink: 0,
		},
		skeletonContainer: {
			display: 'flex',
			gap: 'space.16',
			overflow: 'hidden',
		},
		reviewCardWrapper: {
			width: '[282px]',
			height: '[445px]',
			display: 'flex',
			flexDirection: 'column',
			'& > :first-child': {
				height: '100%',
			},
		},
	},
	variants: {
		platform: {
			mobile: {
				reviewCardWrapper: {
					paddingX: 'space.24',
				},
			},
			desktop: {
				reviewCardWrapper: {},
			},
		},
	},
});

export const swiperWrapperOverride = css.raw({
	gap: 'space.16',
	paddingRight: 'space.64',
});

export const navContainerOverrideStyles = css.raw({
	marginLeft: 0,
	marginTop: 'space.40',
	gap: 'space.12',
});

export const navArrowButtonOverrideStyles = css.raw({
	width: '[space.40!]',
	height: '[space.40!]',
	background: '[transparent!]',
	border: 'none !important',
	borderRadius: 'radius.50p !important',
	boxShadow:
		'0px 1px 0px 0px #FFFFFF1F inset, 0px 2px 4px 0px #00000033, 0px 6px 12px 0px #00000033, 0px 14px 9px 0px #00000026, 0px 26px 10px 0px #0000000D',
	'& svg path': {
		stroke: 'core.primary.white!',
	},
	_hover: {
		boxShadow: '0 3px 10px 0 rgba(0, 0, 0, 0.2)',
		borderColor: 'transparent !important',
	},
	_disabled: {
		cursor: 'default',
		'& svg path': {
			stroke: '[rgba(248, 248, 248, 0.2)!]',
		},
	},
});
