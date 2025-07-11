import { css, sva } from '@headout/pixie/css';

export const fullPageModalStyles = sva({
	slots: ['container', 'content', 'header', 'backgroundImageContainer'],
	base: {
		container: {
			position: 'fixed',
			top: 0,
			left: 0,
			width: '[100vw]',
			height: '[100vh]',
			// z index is set to 100002 to ensure that the modal is visible above the top header
			zIndex: '[100002]',
			transform: 'translateX(100%)',
			transition: 'transform 300ms ease-out',
			'&[data-is-open="true"]': {
				transform: 'translateX(0)',
			},
			willChange: 'transform',
		},
		backgroundImageContainer: {
			position: 'fixed',
			width: '[100vw]',
			height: '[100vh]',
			backgroundColor: 'core.primary.white',
		},
		content: {
			position: 'relative',
			height: '[100%]',
			padding: 'space.16',
			overflowY: 'auto',
		},
		header: {
			position: 'sticky',
			top: 0,
			marginBottom: 'space.12',
			paddingTop: 'space.8',
			// zIndex is set to 1 to ensure that the back button is visible above the content
			zIndex: 1,
		},
	},
});

export const backButtonOverrideStyles = css.raw({
	alignItems: 'flex-start',
	justifyContent: 'flex-start',
	overflow: 'visible',
	transition: 'transform 0.15s ease-in-out',
	'&[data-scrolled="true"]': {
		transform: 'translateX(token(spacing.space.8))',
		position: 'relative',
		_after: {
			content: '""',
			position: 'absolute',
			borderRadius: 'radius.50p',
			backgroundColor: 'core.primary.white',
			border: '[1px solid token(colors.core.grey.200)]',
			width: 'token(spacing.space.40)',
			height: 'token(spacing.space.40)',
			top: '-space.8',
			left: '-space.8',
			// z index is set to -1 to ensure that the background overlay is visible behind the back button
			zIndex: '[-1]',
		},
	},
});
