import { css, sva } from '@headout/pixie/css';

const dropBannerStyle = {
	/* Banner Container Styles */
	bannerContainer: css({
		maxWidth: '1200px',
		margin: '0 24px',
		borderRadius: '16px',
		background: 'linear-gradient(to right, #FFDDE2, #FFF5EB)',
		position: 'relative',
		minHeight: '482px',

		'@media (min-width: 768px)': {
			width: '100%',
			margin: '0 auto',
			marginBottom: '48px',
			minHeight: '220px',
		},
	}),

	/* Mobile Section Styles */
	mobileSection: css({
		display: 'flex',
		justifyContent: 'center',
		width: '100%',
		flexDirection: 'column',
		alignItems: 'flex-start',
		gap: '12px',
	}),

	/* Banner Content Layout Styles */
	bannerContent: css({
		display: 'flex',
		flexDirection: 'column-reverse',
		justifyContent: 'space-between',
		alignItems: 'center',
		gap: '8px',
		padding: '12px',

		'@media (min-width: 768px)': {
			flexDirection: 'row',
			padding: '32px',
		},
	}),

	leftSection: css({
		flex: '1',
		display: 'flex',
		flexDirection: 'column',
		maxWidth: '576px',
		marginTop: '220px',
		padding: '0 12px',

		'@media (min-width: 768px)': {
			marginTop: '0',
			padding: '0',
		},
	}),

	rightSection: css({
		position: 'absolute',
		top: '44px',
		display: 'flex',
		justifyContent: 'flex-end',
		alignItems: 'center',
		height: '190px',
		width: '326px',

		'@media (min-width: 768px)': {
			top: 'auto',
			bottom: '0',
			right: '0',
			transform: 'scale(0.75)',
			transformOrigin: 'bottom right',
			height: '342px',
			width: '596px',
		},
	}),

	/* Discount Tag Styles */
	discountTag: css({
		position: 'relative',
		zIndex: '1',
		display: 'flex',
		height: '26px',
		gap: '8px',
		maxWidth: 'fit-content',
		minWidth: '206px',
		alignItems: 'center',
		padding: '8px 16px',
		borderRadius: '0 0 16px 16px',
		background: 'linear-gradient(180deg, #CC0062 0%, #660031 100%)',
		color: 'core.primary.white',

		'@media (min-width: 768px)': {
			height: '30px',
		},
	}),

	discountTagWrapper: css({
		position: 'absolute',
		top: '-6px',
		left: '50%',
		transform: 'translateX(-50%)',
		zIndex: '1',

		'@media (min-width: 768px)': {
			left: '32px',
			transform: 'none',
		},

		'&::before': {
			content: '""',
			position: 'absolute',
			top: '0',
			left: '-6px',
			width: '0',
			height: '0',
			borderTop: '6px solid transparent',
			borderRight: '6px solid #6B0134',
			borderBottom: '0',
			borderLeft: '0',
		},

		'&::after': {
			content: '""',
			position: 'absolute',
			top: '0',
			right: '-6px',
			width: '0',
			height: '0',
			borderTop: '6px solid transparent',
			borderRight: '0',
			borderBottom: '0',
			borderLeft: '6px solid #6B0134',
		},
	}),

	/* Logo and Text Styles */
	logo: css({
		width: '80px',
		height: '22px',
		objectFit: 'contain',

		'@media (min-width: 768px)': {
			width: '100px',
			height: '30px',
		},
	}),

	title: css({
		margin: '16px 0 4px 0 !important',
	}),

	subtitle: css({
		marginBottom: '16px',
	}),

	ctaButton: css({
		'@media (min-width: 768px)': {
			width: 'fit-content',
		},
	}),

	/* Download App Nudge Component Styles */
	container: css({
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'flex-start',
		gap: '12px',
		padding: '12px',
		width: '100%',
		maxWidth: '470px',
		background: 'core.primary.white',
		borderRadius: '12px',
		marginTop: '8px',
	}),

	leftSectionAppNudge: css({
		display: 'flex',
		flexDirection: 'column',
		gap: '12px',
	}),

	titleAppNudge: css({
		fontWeight: 'bold',
	}),

	stepsContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: '6px',
	}),

	stepItem: css({
		display: 'flex',
		alignItems: 'center',
		gap: '8px',
	}),

	iconContainer: css({
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		width: '20px',
		height: '20px',
	}),

	highlightedText: css({
		fontWeight: 'bold',
		fontSize: '0.75rem',
		lineHeight: '1rem',
		margin: '0 2px',
		position: 'relative',
	}),

	textLineImage: css({
		position: 'absolute',
		bottom: '-4px',
		right: '0',
	}),

	qrCodeContainer: css({
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		gap: '16px',
	}),

	qrCode: css({
		width: '90px',
		height: '90px',
		overflow: 'hidden',
	}),

	divider: css({
		width: '2px',
		height: '127px',
		border: 'none',
		backgroundImage:
			'linear-gradient(180deg, rgba(255, 0, 122, 0) 0%, rgba(255, 0, 122, 0.5) 47%, rgba(255, 0, 122, 0) 100%)',
	}),

	/* Expansion/Collapse Animation Styles */
	expandedContainer: css({
		transition: 'height 0.3s ease-in-out',
	}),

	expandedRightSection: css({
		transform: 'scale(1.1) !important',
		transition: 'transform 0.5s cubic-bezier(0.25, 0.1, 0.25, 1)',
	}),

	collapseButton: css({
		position: 'absolute',
		bottom: '16px',
		right: '16px',
		width: '32px',
		height: '32px',
		borderRadius: '8px',
		backgroundColor: 'white',
		border: 'none',
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		cursor: 'pointer',
		rotate: '180deg',
		boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
		zIndex: 1,
		transition: 'transform 0.2s ease-in-out',

		'&:hover': {
			transform: 'translateY(-2px)',
		},
	}),

	discountTagText: css({
		paddingBottom: '4px',
	}),

	/* Exit Intent Bottom Sheet Styles */
	exitIntentBottomSheetContent: css({
		padding: '24px 16px',
		display: 'flex',
		flexDirection: 'column',
		background: 'core.primary.white',
	}),

	exitIntentDiscountTag: css({
		position: 'relative',
		zIndex: '1',
		display: 'flex',
		height: '26px',
		gap: '8px',
		maxWidth: 'fit-content',
		minWidth: '206px',
		alignItems: 'center',
		padding: '8px 16px',
		borderRadius: '0 0 16px 16px',
		background: 'linear-gradient(180deg, #CC0062 0%, #660031 100%)',
		color: 'core.primary.white',

		'@media (min-width: 768px)': {
			height: '30px',
		},
	}),

	exitIntentDiscountTagWrapper: css({
		position: 'absolute',
		top: '-6px',
		left: '50%',
		transform: 'translateX(-50%)',

		'&::before': {
			content: '""',
			position: 'absolute',
			top: '0',
			left: '-6px',
			width: '0',
			height: '0',
			borderTop: '6px solid transparent',
			borderRight: '6px solid #6B0134',
			borderBottom: '0',
			borderLeft: '0',
		},

		'&::after': {
			content: '""',
			position: 'absolute',
			top: '0',
			right: '-6px',
			width: '0',
			height: '0',
			borderTop: '6px solid transparent',
			borderRight: '0',
			borderBottom: '0',
			borderLeft: '6px solid #6B0134',
		},
	}),

	exitIntentLogo: css({
		width: '80px',
		height: '26px',
		objectFit: 'contain',
	}),

	exitIntentStepsContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: '6px',
		marginTop: '12px',
		marginBottom: '24px',
	}),

	exitIntentStepItem: css({
		display: 'flex',
		alignItems: 'center',
		gap: '8px',
	}),

	exitIntentIconContainer: css({
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		width: '20px',
		height: '20px',
	}),

	exitIntentAnimationContainer: css({
		maxWidth: '337px',
		width: '100%',
		height: '164px',
		borderRadius: '18px',
		margin: '30px auto 22px auto',
		background:
			'linear-gradient(103.58deg, #FFEEE4 29.82%, #FFE8F6 98.11%)',
	}),

	exitIntentButtonContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: '8px',
	}),

	// Additional styles extracted from ExitIntentSheetContent inline styles
	exitIntentDiscountTagPadding: css({
		paddingBottom: '4px',
	}),

	exitIntentHeadingMargin: css({
		marginBottom: '4px',
	}),

	exitIntentDescriptionMargin: css({
		marginBottom: '16px',
	}),

	exitIntentStepsMarginTop: css({
		marginTop: 8,
	}),

	/* Exit Intent Dialog/Popup Styles */
	dialogPopupContainer: css({
		borderRadius: '24px',
		maxWidth: '762px',
		maxHeight: '414px',
		padding: '0',
		width: '100%',
		position: 'relative',
		transition: 'all 0.3s ease',
		boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
		background: 'core.primary.white',
		overflow: 'hidden',
	}),

	dialogSubHeading: css({ marginTop: '4px' }),
	dialogTitle: css({ width: '100%', marginTop: 12 }),
	dialogStepsTitle: css({ fontWeight: 'bold', marginBottom: '12px' }),

	dialogPopupVisible: css({
		transform: 'translateY(0)',
		opacity: 1,
	}),

	dialogPopupHidden: css({
		transform: 'translateY(20px)',
		opacity: 0,
	}),

	dialogCloseButton: css({
		position: 'absolute',
		top: '16px',
		right: '16px',
		background: 'none',
		border: 'none',
		cursor: 'pointer',
		padding: '4px',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		zIndex: 10,
	}),

	dialogPopupContent: css({
		maxWidth: '440px',
		display: 'flex',
		flexDirection: 'column',
		padding: '24px 24px 0',
	}),

	dialogFlexContainer: css({
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: '16px',
		padding: '24px',
	}),

	dialogGradientTopSection: css({
		background:
			'linear-gradient(103.58deg, #FFEEE4 29.82%, #FFE8F6 98.11%)',
		position: 'relative',
		borderRadius: '24px 24px 0 0',
		marginBottom: '-2px',
	}),

	dialogCurvedBottomSection: css({
		position: 'relative',
		width: '100%',
		height: '24px',
		marginTop: '16px',
		left: 0,
		right: 0,
	}),

	dialogCurvedSvgContainer: css({
		position: 'absolute',
		bottom: 0,
		left: 0,
		width: '100%',
		height: '36px',
		overflow: 'hidden',
	}),

	dialogDiscountTag: css({
		top: '-6px',
		left: '32px',
		display: 'flex',
		height: '30px',
		gap: '8px',
		maxWidth: 'fit-content',
		alignItems: 'center',
		padding: '6px 8px',
		borderRadius: '8px',
		background: 'linear-gradient(180deg, #cc0062 0%, #660031 100%)',
		color: 'core.primary.white',
	}),

	dialogLogo: css({
		width: '100px',
		height: '30px',
		objectFit: 'contain',
	}),

	dialogStepsContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: '6px',
		marginTop: '12px',
		marginBottom: '24px',
	}),

	dialogStepItem: css({
		display: 'flex',
		alignItems: 'center',
		gap: '8px',
	}),

	dialogIconContainer: css({
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		width: '20px',
		height: '20px',
	}),

	dialogQrCodeContainer: css({
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		gap: '6px',
		marginTop: '16px',
	}),

	dialogQrCode: css({
		width: '90px',
		height: '90px',
		overflow: 'hidden',
	}),

	dialogFlexDisplay: css({
		display: 'flex',
		alignItems: 'center',
	}),

	dialogDiscountTagPadding: css({
		paddingBottom: '4px',
	}),

	dialogRiveContainer: css({
		height: '224px',
		width: '476px',
		scale: '1.2',
		alignSelf: 'flex-end',
		marginBottom: '-34px',
	}),

	dialogContentBackground: css({
		background: 'transparent !important',
		boxShadow: 'none !important',
	}),
};

export const stepsRecipe = sva({
	slots: [
		'container',
		'stepItem',
		'iconContainer',
		'highlightedText',
		'textLineImage',
		'textWithTimeStyle',
	],
	base: {
		container: {
			display: 'flex',
			flexDirection: 'column',
			gap: '6px',
		},
		stepItem: {
			display: 'flex',
			alignItems: 'center',
			gap: '8px',
		},
		iconContainer: {
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
			width: '20px',
			height: '20px',
		},
		highlightedText: {
			fontWeight: 'bold',
			fontSize: '0.75rem',
			lineHeight: '1rem',
			margin: '0 2px',
			position: 'relative',
		},
		textLineImage: {
			position: 'absolute',
			bottom: '-4px',
			right: '0',
		},
		textWithTimeStyle: {
			maxWidth: '260px',
		},
	},
	variants: {
		variant: {
			default: {},
			exitIntent: {
				container: {
					marginTop: '12px',
					marginBottom: '24px',
				},
			},
			dialog: {
				container: {
					marginTop: '8px',
				},
			},
		},
	},
	defaultVariants: {
		variant: 'default',
	},
});

export const discountTagRecipe = sva({
	slots: ['wrapper', 'tag', 'logo', 'text'],
	base: {
		wrapper: {
			position: 'absolute',
			top: '-6px',
			left: '50%',
			transform: 'translateX(-50%)',
			zIndex: '1',

			'@media (min-width: 768px)': {
				left: '32px',
				transform: 'none',
			},

			'&::before': {
				content: '""',
				position: 'absolute',
				top: '0',
				left: '-6px',
				width: '0',
				height: '0',
				borderTop: '6px solid transparent',
				borderRight: '6px solid #6B0134',
				borderBottom: '0',
				borderLeft: '0',
			},

			'&::after': {
				content: '""',
				position: 'absolute',
				top: '0',
				right: '-6px',
				width: '0',
				height: '0',
				borderTop: '6px solid transparent',
				borderRight: '0',
				borderBottom: '0',
				borderLeft: '6px solid #6B0134',
			},
		},
		tag: {
			position: 'relative',
			zIndex: '1',
			display: 'flex',
			height: '26px',
			gap: '8px',
			maxWidth: 'fit-content',
			minWidth: '206px',
			alignItems: 'center',
			padding: '8px 16px',
			borderRadius: '0 0 16px 16px',
			background: 'linear-gradient(180deg, #CC0062 0%, #660031 100%)',
			color: 'core.primary.white',

			'@media (min-width: 768px)': {
				height: '40px',
			},
		},
		logo: {
			width: '80px',
			height: '22px',
			objectFit: 'contain',

			'@media (min-width: 768px)': {
				width: '100px',
				height: '30px',
			},
		},
		text: {
			textStyle: 'Semantics/UI Label/Large (Heavy)',

			'@media (max-width: 768px)': {
				textStyle: 'Semantics/Subheading/Regular',
			},
			paddingBottom: '4px',
		},
	},
	variants: {
		variant: {
			default: {},
			exitIntent: {
				wrapper: {
					position: 'absolute',
					top: '-6px',
					left: '50%',
					transform: 'translateX(-50%)',
					'&::before': {
						content: '""',
						position: 'absolute',
						top: '0',
						left: '-6px',
						width: '0',
						height: '0',
						borderTop: '6px solid transparent',
						borderRight: '6px solid #6B0134',
						borderBottom: '0',
						borderLeft: '0',
					},

					'&::after': {
						content: '""',
						position: 'absolute',
						top: '0',
						right: '-6px',
						width: '0',
						height: '0',
						borderTop: '6px solid transparent',
						borderRight: '0',
						borderBottom: '0',
						borderLeft: '6px solid #6B0134',
					},
				},
				tag: {
					position: 'relative',
					zIndex: '1',
					display: 'flex',
					height: '26px',
					gap: '8px',
					maxWidth: 'fit-content',
					minWidth: '206px',
					alignItems: 'center',
					padding: '8px 16px',
					borderRadius: '0 0 16px 16px',
					background:
						'linear-gradient(180deg, #CC0062 0%, #660031 100%)',
					color: 'core.primary.white',

					'@media (min-width: 768px)': {
						height: '30px',
					},
				},
				logo: {
					width: '80px',
					height: '26px',
					objectFit: 'contain',
				},
				text: {
					paddingBottom: '4px',
				},
			},
			dialog: {
				wrapper: {
					position: 'static',
					left: 'auto',
					top: 'auto',
					transform: 'none',

					'&::before': {
						display: 'none',
					},

					'&::after': {
						display: 'none',
					},
				},
				tag: {
					display: 'flex',
					height: '30px',
					gap: '8px',
					maxWidth: 'fit-content',
					alignItems: 'center',
					padding: '6px 8px',
					borderRadius: '8px',
					background:
						'linear-gradient(180deg, #cc0062 0%, #660031 100%)',
					color: 'core.primary.white',
					minWidth: 'auto',
				},
				logo: {
					width: '100px',
					height: '30px',
					objectFit: 'contain',
				},
				text: {
					paddingBottom: '4px',
				},
			},
		},
	},
	defaultVariants: {
		variant: 'default',
	},
});

export default dropBannerStyle;
