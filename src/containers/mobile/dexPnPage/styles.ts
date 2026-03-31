import { css, cva, sva } from '@headout/pixie/css';

export const dexPnStyles = sva({
	slots: [
		'wrapper',
		'heroSection',
		'heroHeader',
		'heroTitle',
		'heroImage',
		'featureList',
		'featureItem',
		'featureIcon',
		'featureText',
		'infoCard',
		'infoTitle',
		'infoBulletList',
		'infoBulletItem',
		'infoBulletDot',
		'infoBulletText',
		'reviewsSection',
		'reviewsHeader',
		'divider',
		'ratedHighlyWrapper',
		'ratedHighlyText',
		'awardIconFlipped',
		'reviewCardWrapper',
	],
	base: {
		wrapper: {
			position: 'relative',
			isolation: 'isolate',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.32',
			width: '100%',
			padding: 'space.16',
			paddingTop: 'space.24',
			paddingBottom: '[120px]',
			overflowX: 'clip',
			overflowY: 'visible',
		},
		heroSection: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.12',
			width: '100%',
		},
		heroHeader: {
			display: 'flex',
			gap: 'space.16',
			alignItems: 'center',
			width: '100%',
		},
		heroTitle: {
			flex: '1 0 0',
			textStyle: 'heading.medium',
			color: 'semantic.text.grey.1',
		},
		heroImage: {
			width: '[64px]',
			height: '[64px]',
			borderRadius: 'radius.8',
			flexShrink: 0,
		},
		featureList: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.12',
			width: '100%',
		},
		featureItem: {
			display: 'flex',
			gap: 'space.6',
			alignItems: 'center',
			width: '100%',
		},
		featureIcon: {
			flexShrink: 0,
		},
		featureText: {
			flex: '1 0 0',
			textStyle: 'para.regular',
			color: 'semantic.text.grey.2',
		},
		infoCard: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.6',
			justifyContent: 'center',
			padding: 'space.12',
			borderRadius: 'radius.8',
			border: '[1px solid rgba(0, 0, 0, 0.04)]',
			backgroundColor: '[rgba(0, 0, 0, 0.02)]',
			backdropFilter: 'blur(22px)',
			width: '100%',
		},
		infoTitle: {
			textStyle: 'ui.label.regular',
			color: 'semantic.text.grey.2',
			fontWeight: 'font.weight.500',
		},
		infoBulletList: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.2',
		},
		infoBulletItem: {
			display: 'flex',
			gap: 'space.6',
			alignItems: 'flex-start',
		},
		infoBulletDot: {
			width: '[4px]',
			height: '[4px]',
			borderRadius: '50%',
			backgroundColor: 'semantic.text.grey.3',
			flexShrink: 0,
			marginTop: 'space.8',
		},
		infoBulletText: {
			textStyle: 'para.small',
			color: 'semantic.text.grey.3',
		},
		reviewsSection: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.16',
			width: '[calc(100% + token(spacing.space.48))]',
			overflowX: 'clip',
			overflowY: 'visible',
			marginInline: '-space.24',
		},
		reviewsHeader: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.10',
			paddingLeft: 'space.20',
			paddingRight: 'space.24',
		},
		divider: {
			width: '[1px]',
			height: '[51px]',
			background:
				'linear-gradient(180deg, rgba(0, 0, 0, 0.00) 0%, rgba(0, 0, 0, 0.16) 42%, rgba(0, 0, 0, 0.00) 100%)',
			flexShrink: 0,
		},
		ratedHighlyWrapper: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 'space.5',
		},
		ratedHighlyText: {
			textStyle: 'ui.label.regular',
			color: 'semantic.text.candy',
			fontWeight: 'font.weight.500',
			fontSize: '[13.6px]',
			lineHeight: '[18px]',
			textAlign: 'center',
		},
		awardIconFlipped: {
			transform: 'scaleX(-1)',
		},
		reviewCardWrapper: {
			width: '100%',
			overflow: 'hidden',
			'& > *': {
				height: '100%',
				minWidth: '0!',
				margin: '0!',
				boxShadow: 'none!',
				borderWidth: '1px!',
				borderBottomWidth: '3px',
				borderStyle: 'solid!',
				borderColor: 'semantic.dividers.primary',
				paddingBottom: 'space.12!',
			},
		},
	},
});

export const blobPeachStyles = css({
	position: 'absolute',
	top: '-91px',
	left: '-24px',
	width: '[200px]',
	height: '[200px]',
	borderRadius: '50%',
	backgroundColor: 'core.peachyorange.200',
	opacity: 0.4,
	filter: 'blur(80px)',
	pointerEvents: 'none',
	zIndex: -1,
});

export const blobPinkStyles = css({
	position: 'absolute',
	top: '-133px',
	right: '-365px',
	width: '[580px]',
	height: '[580px]',
	borderRadius: '50%',
	backgroundColor: 'core.candy.200',
	opacity: 0.3,
	filter: 'blur(100px)',
	pointerEvents: 'none',
	zIndex: -1,
});

// zIndex 9999 — must sit above all page content and the bottom bar (zIndex 100) on desktop
export const desktopOverlayStyles = css({
	display: 'none',
	position: 'fixed',
	inset: 0,
	zIndex: 9999,
	backgroundColor: 'core.primary.white',
	alignItems: 'center',
	justifyContent: 'center',
	textStyle: 'heading.medium',
	color: 'semantic.text.grey.2',
	_desktop: {
		display: 'flex',
	},
});

// zIndex 100 — sits above page content but below the desktop overlay (zIndex 9999)
export const bottomBarRecipe = cva({
	base: {
		position: 'fixed',
		bottom: 0,
		left: 0,
		right: 0,
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		gap: 'space.8',
		paddingTop: 'space.16',
		paddingBottom: 'space.12',
		paddingInline: 'space.16',
		backgroundColor: 'core.primary.white',
		boxShadow: '0 -2px 10px 0 rgba(0, 0, 0, 0.12)',
		zIndex: 100,
		transform: 'translateY(100%)',
		transition: 'transform 300ms cubic-bezier(0.7, 0, 0.3, 1)',
	},
	variants: {
		visible: {
			true: {
				transform: 'translateY(0)',
			},
		},
	},
});

export const bottomBarButtonStyles = css({
	width: '100%',
});

export const inviteCodeRowStyles = css({
	display: 'flex',
	gap: 'space.4',
	alignItems: 'center',
	justifyContent: 'center',
	background: 'none',
	border: 'none',
	padding: 0,
	cursor: 'pointer',
	transition: 'transform 200ms cubic-bezier(0.7, 0, 0.3, 1)',
	_active: {
		transform: 'scale(0.98)',
	},
});

export const inviteCodeTextRecipe = cva({
	base: {
		textStyle: 'para.small',
		color: 'semantic.text.grey.2',
		textAlign: 'center',
	},
	variants: {
		bold: {
			true: {
				fontWeight: 'font.weight.500',
			},
		},
	},
});

export const copyButtonStyles = css({
	display: 'flex',
	alignItems: 'center',
	paddingTop: 'space.2',
	'& svg': {
		width: '[12px]',
		height: '[12px]',
	},
});

export const appStoreRatingStyles = css({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	gap: 'space.2',
});

export const appStoreLogoStyles = css({
	height: '[18px]',
});

export const starsRowStyles = css({
	display: 'flex',
	gap: 'space.2',
	alignItems: 'center',
});

export const starIconStyles = css({
	width: '[18px]',
	height: '[18px]',
	color: 'semantic.text.grey.1',
});

export const halfStarContainerStyles = css({
	position: 'relative',
	width: '[18px]',
	height: '[18px]',
});

export const heroImageWrapperStyles = css({
	position: 'relative',
	width: '[64px]',
	height: '[64px]',
	flexShrink: 0,
	overflow: 'visible',
});

export const dexRiveAnimationStyles = css({
	position: 'absolute',
	top: '50%',
	left: '50%',
	width: '[56px]',
	height: '[56px]',
	zIndex: 1000,
	transform: 'translate(calc(-50% - 3px), calc(-50% - 1px)) rotate(-13deg)',
});

export const dexRiveAnimationHostStyles = css({
	display: 'block',
	width: '100%',
	height: '100%',
	minWidth: '[1px]',
	minHeight: '[1px]',
	overflow: 'hidden',
});
