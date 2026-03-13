import { sva } from '@headout/pixie/css';

export const entertainmentCollectionPageRecipe = sva({
	slots: [
		'root',
		'contentWrapper',
		'collectionHeaderContainer',
		'contentContainer',
		'childCollectionsContainer',
		'reviewSectionContainer',
		'sectionsTabCarouselWrapper',
	],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
			overflowX: 'clip',
		},
		contentWrapper: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
		},
		collectionHeaderContainer: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
			height: '100%',
			minHeight: '[156px]', // To prevent layout shift

			_desktop: {
				minHeight: '[300px]', // To prevent layout shift
			},
		},
		contentContainer: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
			padding: '[0 token(spacing.space.16)]',
			overflow: 'hidden',

			_desktop: {
				width: '[75rem]',
				margin: '0 auto',
				padding: 0,
			},
		},
		childCollectionsContainer: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
			gap: 'space.40',

			_mobile: {
				width: '[calc(100% + 2 * token(spacing.space.16))]',
				marginLeft: '-space.16',
			},
		},
		reviewSectionContainer: {
			background:
				'linear-gradient(180deg, rgba(248, 246, 255, 0) 0%, #F8F6FF 100%)',
			width: '100vw',
			marginY: 'space.40',

			_mobile: {
				marginY: 'space.32',
			},
		},
		sectionsTabCarouselWrapper: {
			margin: '[token(spacing.space.16) 0 !important]',

			_mobile: {
				margin: '[token(spacing.space.12) 0 !important]',
			},
		},
	},
});
