import { sva } from '@headout/pixie/css';

export const collectionReviewsSwipesheetRecipe = sva({
	slots: [
		'reviews',
		'header',
		'footer',
		'footerBlock',
		'closeButton',
		'swipesheetContentWrapper',
	],
	base: {
		swipesheetContentWrapper: {
			position: 'relative',
		},
		reviews: {
			padding:
				'[0 token(spacing.space.16) token(spacing.space.32) token(spacing.space.16)]',
			height: '[calc(90dvh - 8.3125rem)]',
			marginTop: '[3.3125rem]',
			width: '[100%]',
			overflowY: 'auto',
			overflowX: 'hidden',
			display: 'flex',
			flexDirection: 'column',
			WebkitOverflowScrolling: 'touch',
			position: 'relative',
			paddingBottom: 'space.80',

			'& .mobile-carousel-container': {
				marginBottom: 0,
			},
		},
		header: {
			display: 'flex',
			alignItems: 'center',
			background: 'core.primary.white',
			padding:
				'[token(spacing.space.4) token(spacing.space.16) token(spacing.space.16)]',
			marginTop: 'space.12',
			position: 'absolute',
			top: 0,
			left: 0,
			zIndex: 10000, // This is so that the modal header is above the content.
			width: '[100vw]',
			boxSizing: 'border-box',
			borderBottom: '[1px solid token(colors.semantic.dividers.dark)]',
			justifyContent: 'space-between',
			color: 'semantic.text.grey.1',
		},
		footer: {
			position: 'fixed',
			width: '[100%]',
			bottom: 0,
			zIndex: 100003, // 100002 is the z-index of the swipesheet content.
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
		closeButton: {
			border: 'none',
		},
	},
});
