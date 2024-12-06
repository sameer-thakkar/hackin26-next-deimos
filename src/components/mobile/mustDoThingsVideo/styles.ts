import { css, sva } from '@headout/pixie/css';

export const container = css({
	display: 'flex',
	flexDirection: 'column',
	margin: '0 16px 48px',
});

export const heading = css({
	color: 'semantic.text.grey.2',
	// oldFontToken: Heading/Small;
	fontFamily: 'font.family.hd',
	fontSize: 'font.size.18',
	fontWeight: 'font.weight.500',
	lineHeight: 'lh.24',
	letterSpacing: 'ls.6',
});

export const videoContainer = css({
	position: 'relative',
	height: '100%',
	width: '100%',
	borderRadius: 'radius.12',
	overflow: 'hidden',
	transition: 'transform 300ms cubic-bezier(0.7, 0, 0.3, 1)',
	_active: {
		transform: 'scale(0.98)',
	},
	_focus: {
		transform: 'scale(0.98)',
	},
});

export const videoOverlay = sva({
	slots: ['container', 'button', 'heading', 'duration', 'wrapper'],
	base: {
		wrapper: {
			position: 'absolute',
			width: '100%',
			height: '100%',
			top: 0,
			left: 0,
			zIndex: 3,
		},
		container: {
			position: 'relative',
			background:
				'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000000 100%)',
			display: 'flex',
			flexDirection: 'column',
			padding: 'space.16',
			justifyContent: 'end',
			width: '100%',
			height: '100%',
		},
		button: {
			position: 'absolute',
			left: '50%',
			top: '50%',
			transform: 'translate(-50%, -50%)',
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
			background: '#FFFFFF66',
			border: '1px solid white',
			borderRadius: 'radius.50p',
			height: '40px',
			width: '40px',

			'& svg': {
				fill: 'core.primary.white',
			},
		},
		heading: {
			textStyle: 'Semantics/Heading/Regular',
			color: 'core.primary.white',

			lineClamp: 1,
			WebkitLineClamp: 1,
			overflow: 'hidden',
			textAlign: 'left',
		},
		duration: {
			textStyle: 'Semantics/UI Label/Medium',
			color: 'core.primary.white',
			marginTop: 'space.2',
			textAlign: 'left',
			opacity: 0.8,
		},
	},
});
