import { css } from '@headout/pixie/css';

export const styles = {
	heroSectionRoot: css({
		position: 'relative',
		width: '[100%]',
		background: 'transparent',
		overflow: 'hidden',
		height: '[385px]',
		marginTop: '[-3.5rem]',
		zIndex: 0,
		transform: 'translateZ(0)',
	}),
	heroSectionRootNoSlots: css({
		height: '[508px]',
		marginBottom: 'space.48',
	}),
	heroSectionBackground: css({
		position: 'absolute',
		top: 0,
		left: 0,
		width: '[100%]',
		height: '[100%]',
		zIndex: 0,
	}),
	heroSectionContent: css({
		position: 'absolute',
		top: 0,
		left: 0,
		width: '[100%]',
		height: '[100%]',
		zIndex: 0,
	}),
	heroSectionBody: css({
		width: '[100%]',
		maxWidth: '[75rem]',
		margin: '0 auto',
		display: 'flex',
		gap: 'space.16',
		paddingTop: '[78px]',
		flexDirection: 'column',
		paddingX: 'space.16',
	}),
	noSlotsAvailableContent: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.20',
	}),
	noSlotsAvailableSection: css({
		width: '[100%]',
		height: '[100%]',
	}),
	noSlotsAvailableTitle: css({
		textStyle: 'display.small',
		color: 'semantic.text.white',
	}),
	noSlotsAvailableDescription: css({
		textStyle: 'para.medium',
		color: 'semantic.text.white',
		opacity: 0.8,
		marginTop: 'space.6',
	}),
	noSlotsAvailableButton: css({
		width: '[202px]',
		maxWidth: '[202px]',
	}),
	creditsOfferSection: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.32',
	}),
	creditsOfferText: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.4',
	}),
	creditsOfferDescription: css({
		color: 'semantic.text.white',
		fontFamily: 'font.family.hd',
		fontSize: '26px',
		lineHeight: '34px',
		letterSpacing: '0.4px',
		fontWeight: '500',
		maxWidth: '85%',
	}),
	creditsOfferDescriptionHighlight: css({
		fontFamily: 'font.family.hd',
		fontSize: '30px',
		fontWeight: '700',
		lineHeight: '34px',
		letterSpacing: '0.4px',
	}),
	creditsOfferBadge: css({
		color: 'semantic.text.white',
		textStyle: 'ui.label.regular',
		opacity: 0.8,
		display: 'flex',
		alignItems: 'center',
		gap: 'space.10',
		'& > svg': {
			marginTop: 'space.2',
		},
	}),
	heroMobileImageContainer: css({
		position: 'absolute',
		bottom: 0,
		right: 0,
	}),
	howItWorksTitle: css({
		position: 'fixed',
		top: '[1rem]',
		right: 0,
		color: 'semantic.text.white',
		textStyle: 'subheading.regular',
		opacity: 1,
		/* Must be above mobile header z-index (100001) to render over its gradient overlay */
		zIndex: '[100002]',
		pointerEvents: 'auto',
		cursor: 'pointer',
		paddingRight: 'space.24',
	}),
	marqueeContainer: css({
		width: '100%',
		height: '[28px]',
		overflow: 'hidden',
		background:
			'linear-gradient(90.15deg, #01373E 3.4%, #076C4D 37.2%, #309352 76.64%, #070706 101.73%)',
		/* Prevent vertical flash and reset list so react-light-marquee ul doesn't add extra space */
		'& > ul': {
			display: 'flex',
			flexDirection: 'row',
			width: '100%',
			height: '100%',
			margin: 0,
			padding: 0,
			listStyle: 'none',
			gap: 0,
		},
		'& > ul > li': {
			margin: 0,
			padding: 0,
			flexShrink: 0,
			minWidth: 0,
			display: 'flex',
		},
	}),
	marqueeLabelContainer: css({
		display: 'flex',
		alignItems: 'center',
		gap: 'space.8',
		height: '[28px]',
		width: 'max-content',
		margin: 0,
		marginInlineEnd: 'space.8',
		'& > *': {
			margin: 0,
		},
		'& svg': {
			display: 'block',
			flexShrink: 0,
		},
	}),
	marqueeLabel: css({
		padding: 'space.8',
		whiteSpace: 'nowrap',
		width: '[max-content]',
		maxWidth: '[max-content]',
	}),
	heroMobileFooter: css({}),
	signUpMobileContainer: css({
		paddingX: 'space.16',
		paddingBottom: 'space.48',
		transform: 'translateZ(0)',
		background: `
			linear-gradient(
				180deg,
				rgba(255, 255, 255, 0) 0%,
				rgba(255, 255, 255, 0) 65%,
				#FFFFFF 100%
			),
			linear-gradient(
				135deg,
				#D9FFB8 0%,
				#E5FFEE 30%,
				#EEFFF7 60%,
				#F3FFFB 100%
			)
			`,
	}),
	signUpTitle: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.grey.1',
		paddingTop: 'space.20',
		paddingBottom: 'space.16',
	}),
	signUpMobileForm: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.8',
	}),
};
