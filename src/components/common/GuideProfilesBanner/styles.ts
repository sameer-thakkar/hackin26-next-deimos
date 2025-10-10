import { css, sva } from '@headout/pixie/css';

export const guideBannerStyles = sva({
	slots: ['root', 'content', 'title', 'linkCta', 'badge', 'badgeContainer'],
	base: {
		root: {
			marginLeft: '-space.16',
			marginRight: '-space.16',
			width: 'calc(100% + 32px)',
			position: 'relative',
			background:
				'linear-gradient(180deg, rgba(253, 245, 251, 1) 0%, rgba(255, 255, 255, 1) 100%)',
			display: 'flex',
			flexDirection: 'row',
			justifyContent: 'space-between',
			height: 0,
			cursor: 'pointer',
			'& .chevron-icon': {
				transition: 'transform 0.3s cubic-bezier(0.7, 0, 0.3, 1)',
			},

			_hover: {
				'& .chevron-icon': {
					transform: 'translateX(2px)',
				},
			},
			opacity: 0,
			transition:
				'height 200ms cubic-bezier(0.7, 0, 0.3, 1), opacity 200ms cubic-bezier(0.7, 0, 0.3, 1)',

			// Hide all child elements of the banner while it is expanding
			'& > *': {
				opacity: 0,
				transition: 'opacity 300ms cubic-bezier(0.7, 0, 0.3, 1)',
				transitionDelay: '300ms',
			},
		},
		content: {
			padding:
				'token(spacing.space.10) 0 token(spacing.space.12) token(spacing.space.12)',
		},
		title: {
			textStyle: 'subheading.regular',
			color: 'semantic.text.grey.2',
			width: '100%',
		},
		linkCta: {
			display: 'flex',
			alignItems: 'center',
			gap: 'spacing.1',
			width: 'fit-content',
			textStyle: 'ui.label.small',
			transition: 'all 0.3s cubic-bezier(0.7, 0, 0.3, 1)',
			color: 'core.grey.800',
		},
		badgeContainer: {
			overflowY: 'clip',
			height: 'calc(100% + token(spacing.space.16))', // so that box shadow not get cropped from the bottom
		},
		badge: {
			transform: 'rotate(6deg)',
			margin: 'token(spacing.space.8) token(spacing.space.14) token(spacing.space.6) 0',
		},
	},
	variants: {
		isBannerVisible: {
			true: {
				root: {
					height: '[58px]',
					opacity: 1,
					'& > *': { opacity: 1 },
				},
			},
		},
	},
});

export const OverridelinkStyles = css({
	_hover: {
		color: 'core.grey.800 !important',
	},
	'& div': {
		gap: 'space.2',
		alignItems: 'center',
	},
});
