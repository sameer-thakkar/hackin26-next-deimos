import { sva } from '@headout/pixie/css';

export const whatsAppWidgetStyles = sva({
	slots: [
		'header',
		'wrapper',
		'whatsappContainer',
		'topContainer',
		'imageWrapper',
		'headingTitle',
		'wrapperContainer',
		'boosters',
		'booster',
		'boosterLabel',
		'ctaWrapper',
		'whatsappBgTopRight',
		'whatsappBgBottomLeft',
	],
	base: {
		whatsappContainer: {
			marginBottom: 'space.20',
			paddingBottom: 'space.24',
		},
		wrapperContainer: {
			background:
				'[linear-gradient(93.69deg, #10A35A 0.19%, #3FCEBD 88.49%)]',
			paddingTop: 'space.4',
			borderRadius: 'radius.12',
			marginX: 'space.16',
			overflow: 'visible',
			width: 'auto',
			maxHeight: '422px',
			boxSizing: 'border-box',
		},
		wrapper: {
			width: 'auto',
			maxHeight: '100%',
			boxSizing: 'border-box',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.16',
			paddingY: '[token(spacing.space.12) token(spacing.space.16)]',
			paddingX: '0',
			borderRadius: 'radius.12',
			backgroundColor: '[#F1FFF6]',
			overflow: 'hidden',
			zIndex: '100',
			position: 'relative',
			border: '[1px solid rgba(0, 0, 0, 0.06)]',
		},
		whatsappBgTopRight: {
			position: 'absolute',
			top: '0',
			right: '0',
			width: '[292px]',
			height: '[292px]',
		},
		whatsappBgBottomLeft: {
			position: 'absolute',
			bottom: '0',
			left: '0',
			width: '[292px]',
			height: '[292px]',
		},
		topContainer: {
			width: 'auto',
			maxHeight: '100%',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.10',
			marginX: 'space.16',
		},
		header: {
			width: '100%',
			display: 'flex',
			justifyContent: 'space-between',
			gap: 'space.12',
		},
		imageWrapper: {
			position: 'relative',
			display: 'flex',
			width: '[47px]',
			height: '[47px]',
		},
		headingTitle: {
			textStyle: 'Semantics/Heading/Regular',
			maxWidth: '[252px]',
			color: 'semantic.text.grey.1',
		},
		boosters: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.10',
		},
		booster: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.6',
		},
		boosterLabel: {
			color: 'semantic.text.black.translucent',
		},
		ctaWrapper: {
			paddingX: 'space.16',
		},
	},
});

export const slideUpKeyframe = {
	'0%, 100%': { transform: 'translateY(0)', opacity: 1 },
	'46%': {
		transform: '[translateY(-1rem)]',
		opacity: 1,
	},
	'50%': {
		transform: '[translateY(-1rem)]',
		opacity: 0,
	},
	'62%': {
		transform: '[translateY(1rem)]',
		opacity: 0,
	},
	'64%': {
		transform: '[translateY(1rem)]',
		opacity: 1,
	},
};

export const slideDownKeyframe = {
	'0%, 100%': { transform: '[translateY(0)]', opacity: 1 },
	'46%': {
		transform: '[translateY(1rem)]',
		opacity: 1,
	},
	'50%': {
		transform: '[translateY(1rem)]',
		opacity: 0,
	},
	'62%': {
		transform: '[translateY(-1rem)]',
		opacity: 0,
	},
	'64%': {
		transform: '[translateY(-1rem)]',
		opacity: 1,
	},
};
