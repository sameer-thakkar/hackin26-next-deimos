import { sva } from '@headout/pixie/css';

export const navigationControlsStyles = sva({
	slots: ['root', 'navButton', 'pageIndicator'],

	base: {
		root: {
			position: 'absolute',
			bottom: 'space.32',
			left: 'space.32',
			zIndex: '10',
			display: 'flex',
			alignItems: 'center',
			gap: 'space.8',
		},

		navButton: {
			width: '2.25rem', // 36px
			height: '2.25rem',
			borderRadius: '1.5rem', // 24px (full circle)
			backgroundColor: 'rgba(255, 255, 255, 0.1)',
			border: 'none',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			cursor: 'pointer',
			transition: 'all 0.2s ease',
			padding: 'space.8',

			// Figma shadows
			boxShadow:
				'0px 4px 12px -4px rgba(0, 0, 0, 0.25), inset 0.5px 0.5px 0px 0px rgba(255, 255, 255, 0.05)',

			_hover: {
				backgroundColor: 'rgba(255, 255, 255, 0.15)',
			},

			_disabled: {
				opacity: '0.5',
				cursor: 'not-allowed',
			},
		},

		pageIndicator: {
			// Figma: Semantics/Tags/Medium
			textStyle: 'tags.medium',
			display: 'block',
			textAlign: 'center',
			color: 'semantic.text.white',
			minWidth: '2rem', // 32px fixed width from Figma
		},
	},

	variants: {
		isMobile: {
			true: {
				root: {
					bottom: 'space.16',
					left: 'space.16',
				},
				navButton: {
					width: '[28px]',
					height: '[28px]',
				},
				pageIndicator: {
					textStyle: 'tags.regular',
				},
			},
		},
	},

	defaultVariants: {
		isMobile: false,
	},
});
