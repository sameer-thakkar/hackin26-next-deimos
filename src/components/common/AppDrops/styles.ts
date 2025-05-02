import { css, cva, sva } from '@headout/pixie/css';

const dropBannerStyle = {
	/* Banner Container Styles */
	bannerContainer: css({
		maxWidth: '75rem',
		margin: '0 1.5rem',
		borderRadius: '16px',
		background: 'linear-gradient(to right, #FFDDE2, #FFF5EB)',
		position: 'relative',
		minHeight: '30.125rem',
		marginBottom: '48px',

		'@media (min-width: 768px)': {
			width: '100%',
			margin: '0 auto',
			minHeight: '220px',
			marginBottom: '48px',
		},
	}),

	/* Mobile Section Styles */
	mobileSection: css({
		display: 'flex',
		justifyContent: 'center',
		width: '100%',
		flexDirection: 'column',
		alignItems: 'flex-start',
		gap: '0.75rem',
	}),

	/* Banner Content Layout Styles */
	bannerContent: css({
		display: 'flex',
		flexDirection: 'column-reverse',
		justifyContent: 'space-between',
		alignItems: 'center',
		gap: '0.5rem',
		padding: '1rem',

		'@media (min-width: 768px)': {
			flexDirection: 'row',
			padding: '32px',
		},
	}),

	leftSection: css({
		flex: '1',
		display: 'flex',
		flexDirection: 'column',
		maxWidth: '36rem',
		marginTop: '13.75rem',

		'@media (min-width: 768px)': {
			marginTop: '0',
			padding: '0',
		},
	}),

	rightSection: css({
		position: 'absolute',
		top: '3.125rem',
		display: 'flex',
		justifyContent: 'flex-end',
		alignItems: 'center',
		height: '12.5rem',
		width: '20.375rem',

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

	title: cva({
		base: {
			margin: '1rem 0 0.25rem 0 !important',
			'@media (max-width: 767px)': {
				boxShadow: '-0.0625rem -0.4375rem 1.25rem 0px #ffefc6e0',
			},
			color: 'core.candy.800',
		},
		variants: {
			isMobile: {
				true: {
					textStyle: 'Semantics/Heading/Regular',
				},
				false: {
					textStyle: 'Semantics/Display/XS',
				},
			},
		},
		defaultVariants: {
			isMobile: false,
		},
	}),

	subtitle: cva({
		base: {
			marginBottom: '1rem',
			color: 'semantic.text.grey.2',
		},
		variants: {
			isMobile: {
				true: {
					textStyle: 'Semantics/UI Label/Small',
				},
				false: {
					textStyle: 'Semantics/Para/Medium',
				},
			},
		},
		defaultVariants: {
			isMobile: false,
		},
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
		textStyle: 'Semantics/Tags/Booster',
		color: 'core.candy.800',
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
		paddingTop: '48px',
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
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		width: '100%',
		height: '10.25rem',
		borderRadius: '18px',
		margin: '3rem auto 22px auto',
		background:
			'linear-gradient(103.58deg, #FFEEE4 29.82%, #FFE8F6 98.11%)',
	}),

	exitIntentRiveContainer: css({
		scale: '1.15',
		marginBottom: '24px',
		height: '10.25rem',
		width: '21.375rem',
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

	exitIntentHeading: css({
		marginBottom: '4px',
		textStyle: 'Semantics/Heading/Regular',
		color: 'core.candy.800',
	}),

	exitIntentDescription: css({
		marginBottom: '16px',
		textStyle: 'Semantics/Para/Small',
		color: 'semantic.text.grey.2',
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

	dialogSubHeading: css({
		marginTop: '4px',
		textStyle: 'Semantics/Para/Regular',
		color: 'semantic.text.grey.2',
	}),

	dialogTitle: css({
		width: '100%',
		marginTop: 12,
		textStyle: 'Semantics/Display/Small',
		color: 'core.candy.800',
	}),
	dialogStepsTitle: css({
		fontWeight: 'bold',
		marginBottom: '12px',
		textStyle: 'Semantics/Tags/Booster',
		color: 'core.candy.800',
	}),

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
		width: '316px',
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
			'@media (max-width: 768px)': {
				gap: '16px',
			},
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
			gap: '8px',
			maxWidth: 'fit-content',
			minWidth: '12.875rem',
			alignItems: 'center',
			padding: '8px 16px',
			borderRadius: '0 0 16px 16px',
			background: 'linear-gradient(180deg, #CC0062 0%, #660031 100%)',
			color: 'core.primary.white',

			'@media (min-width: 768px)': {
				height: '2.5rem',
			},
		},
		logo: {
			width: '5rem',
			height: '1.375rem',
			objectFit: 'contain',

			'@media (min-width: 768px)': {
				width: '6.25rem',
				height: '1.875rem',
			},
		},
		text: {
			paddingBottom: '4px',
			whiteSpace: 'nowrap',
		},
	},
	variants: {
		variant: {
			default: {},
			exitIntent: {
				wrapper: {
					top: '1.25rem',
					paddingTop: '4px',
					'&::before': {
						display: 'none',
					},

					'&::after': {
						display: 'none',
					},
				},
				tag: {
					borderRadius: '1rem',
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
					height: '1.875rem',
					padding: '6px 8px',
					borderRadius: '8px',
					minWidth: 'auto',
				},
				logo: {
					width: '6.25rem',
					height: '1.875rem',
				},
			},
		},
		isMobile: {
			true: {
				text: {
					textStyle: 'Semantics/Subheading/Regular',
				},
			},
			false: {
				text: {
					textStyle: 'Semantics/UI Label/Large (Heavy)',
				},
			},
		},
	},
	defaultVariants: {
		variant: 'default',
		isMobile: false,
	},
});

export default dropBannerStyle;
