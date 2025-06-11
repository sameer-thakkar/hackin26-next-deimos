import { sva } from '@headout/pixie/css';

export const overviewRecipe = sva({
	slots: [
		'root',
		'content',
		'header',
		'closeButton',
		'footer',
		'footerBlock',
		'highlightsContainer',
		'highlightLabel',
		'primaryContent',
		'planYourVisitContainer',
		'planYourVisitLabel',
	],
	base: {
		root: {
			zIndex: 100002, // This is so that the modal is above the header.
			position: 'fixed',
			overflow: 'hidden',
			touchAction: 'none',
		},
		content: {
			height: '[calc(90dvh - 8.3125rem)]',
			marginTop: '[3.8rem]',
			marginBottom: '[5.25rem]',
			width: '[100%]',
			overflowY: 'scroll',
			overflowX: 'hidden',
			WebkitOverflowScrolling: 'touch',
			position: 'relative',
		},
		primaryContent: {
			padding:
				'[0 token(spacing.space.16) token(spacing.space.16) token(spacing.space.16)]',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.32',
		},
		header: {
			display: 'flex',
			alignItems: 'center',
			background: 'core.primary.white',
			padding:
				'[token(spacing.space.4) token(spacing.space.16) token(spacing.space.16) token(spacing.space.16)]',
			marginTop: 'space.12',
			position: 'fixed',
			top: 0,
			left: 0,
			zIndex: 10000, // This is so that the modal is above the content.
			width: '[100vw]',
			boxSizing: 'border-box',
			borderBottom: '[1px solid token(colors.semantic.dividers.dark)]',
			justifyContent: 'space-between',
		},
		closeButton: {
			border: 'none',
		},
		footer: {
			position: 'fixed',
			width: '[100%]',
			bottom: 0,
			zIndex: 2,
			background: 'semantic.surface.light.white',
		},
		footerBlock: {
			padding:
				'[token(spacing.space.12) token(spacing.space.16) token(spacing.space.20)]',
			display: 'flex',
			justifyContent: 'space-between',
			alignItems: 'center',
			columnGap: 'space.12',
			boxShadow: '[0px -2px 12px 0px #0000001A]',
		},
		highlightLabel: {
			paddingLeft: 'space.24',
			paddingRight: 'space.24',
			paddingBottom: 'space.6',
		},
		highlightsContainer: {
			marginX: '-space.24',

			'& .heading-text': {
				display: 'none',
			},

			'& .card-image-container': {
				'&::after': {
					backgroundImage:
						'[linear-gradient(180deg, rgba(0, 0, 0, 0) 75%, #000000 100%) !important]',
				},
			},
		},
		planYourVisitContainer: {
			'& .plan-your-visit-tab-panel': {
				padding: '[0 token(spacing.space.16) token(spacing.space.24)]',
			},
		},
		planYourVisitLabel: {
			paddingLeft: 'space.16',
			paddingRight: 'space.16',
		},
	},
});
