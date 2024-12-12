import { css, cva } from '@headout/pixie/css';

export const userBoxWrapper = css({
	position: 'relative',
	marginLeft: '12px',
	display: 'flex',
	alignItems: 'center',
	borderWidth: '1px',
	borderStyle: 'solid',
	borderRadius: '50%',
	borderColor: 'core.primary.white',
});

export const userInfoWrapper = css({
	height: '100%',
	cursor: 'pointer',
	display: 'flex',
	alignItems: 'center',

	'& .user-image': {
		width: '40px',
		height: '40px',
		borderRadius: '50%',
		overflow: 'hidden',
		position: 'relative',

		'& svg, & img': {
			// @ts-ignore
			userDrag: 'none',
			width: '100%',
			height: '100%',
			objectFit: 'cover',
		},
	},
});

export const userPopup = cva({
	base: {
		position: 'absolute',
		width: '18.75rem',
		transform: 'scaleY(0)',
		transformOrigin: 'top',
		top: '3.75rem',
		right: '0',
		boxShadow:
			'0px 0px 1px rgba(0, 0, 0, 0.1),\n\t\t\t0px 2px 8px rgba(0, 0, 0, 0.1)',
		borderRadius: '0.5rem',
		transition: 'all 0.2s ease-in-out 0s',
		maxHeight: '0',
		overflow: 'hidden',
		zIndex: 300,
		backgroundColor: 'white',
		opacity: 0,
		pointerEvents: 'none',
	},
	variants: {
		hovered: {
			true: {
				zIndex: 9999,
				top: '3.75rem',
				maxHeight: '37.5rem',
				transform: 'scaleY(1)',
				opacity: 1,
				pointerEvents: 'auto',
			},
		},
	},
});

export const userDetailsWrapper = css({
	margin: '1.25rem',
	display: 'flex',

	'& .user-image': {
		width: '3.125rem',
		height: '3.125rem',
		flexShrink: 0,
		overflow: 'hidden',
		borderRadius: '50%',
		position: 'relative',

		'& svg, & img': {
			width: '100%',
			height: '100%',
			objectFit: 'cover',
		},
	},
});

export const userNameEmailWrapper = css({
	display: 'flex',
	flexDirection: 'column',
	flex: 1,
	marginLeft: '0.75rem',
});

export const userName = css({
	width: '100%',
	marginBottom: '0.375rem',

	'& span': {
		fontWeight: 500,
	},
});

export const userEmail = css({
	width: '100%',

	'& span': {
		color: '#9a9a9a',
	},
});

export const userImageLarge = css({
	cursor: 'pointer',
});

export const accountItems = css({
	margin: '0.625rem 1.25rem',
});

export const accountItem = css({
	padding: '0.625rem 0',
	cursor: 'pointer',
	display: 'flex',
	alignItems: 'center',
	textDecoration: 'none',

	'& .label': {
		flex: 1,
		color: '#545454',
		textAlign: 'left',

		'& span': {
			fontSize: '0.875rem',
		},
	},

	_hover: {
		'& .label': {
			color: 'core.primary.purps',
		},
	},

	'&.wallet-wrapper': {
		cursor: 'auto',

		_hover: {
			'& .label': {
				color: 'core.primary.purps',
			},
		},

		'& .wallet-amount': {
			color: 'core.primary.purps',

			'& span': {
				fontSize: '0.875rem',
				fontWeight: 500,
			},
		},

		'& a': {
			display: 'contents',
		},
	},

	'&.sign-out-wrapper': {
		'& .label': {
			color: 'semantic.link.destructive',
			transition: 'all 0.2s ease-in-out 0s',
		},

		_hover: {
			'& .label': {
				color: 'core.warningred.800',
			},
		},
	},
});

export const creditsWrapper = cva({
	variants: {
		isWhitelabel: {
			true: {
				_hover: {
					'& .label': {
						color: '#545454',
					},
				},
			},
			false: {
				_hover: {
					'& .label': {
						color: 'core.primary.purps',
					},
				},
			},
		},
	},
});
