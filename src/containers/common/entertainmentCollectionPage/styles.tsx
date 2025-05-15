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

			'@media (min-width: 768px)': {
				minHeight: '[300px]', // To prevent layout shift
			},
		},
		contentContainer: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
			padding: '[0 token(spacing.space.16)]',
			overflow: 'hidden',

			'@media (min-width: 768px)': {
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

			'@media (max-width: 768px)': {
				width: '[calc(100% + 2 * token(spacing.space.16))]',
				marginLeft: '-space.16',
			},
		},
		reviewSectionContainer: {
			background:
				'linear-gradient(180deg, rgba(248, 246, 255, 0) 0%, #F8F6FF 100%)',
			width: '100vw',
			marginBottom: 'space.40',

			'@media (max-width: 768px)': {
				padding: '[0 token(spacing.space.16)]',
				marginBottom: 'space.32',
			},
		},
		sectionsTabCarouselWrapper: {
			margin: '[token(spacing.space.16) 0 !important]',

			'@media (max-width: 768px)': {
				margin: '[token(spacing.space.12) 0 !important]',
			},
		},
	},
});
