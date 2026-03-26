import { sva } from '@headout/pixie/css';

export const reviewSectionStylesRecipe = sva({
	slots: ['root', 'headingContainer', 'heading', 'skeletonCarousel'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.24',
			marginBottom: 'space.32',
			marginTop: 'space.64',

			_desktop: {
				maxWidth: '[75rem]',
				minWidth: '[62.5rem]',
				margin: '[72px auto 0]',
			},

			_mobile: {
				width: ['100vw'],
				padding: '0 token(spacing.space.16)',
				overflow: 'hidden',
			},
		},
		headingContainer: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.8',

			_mobile: {
				justifyContent: 'space-between',
				width: '100%',
			},
		},
		heading: {
			maxWidth: 'calc(100% - 40px)',
		},
		skeletonCarousel: {
			display: 'flex',
			flexDirection: 'row',
			overflowX: 'auto',
			'&::-webkit-scrollbar': {
				display: 'none',
			},
			'& > *': {
				flexShrink: 0,
			},

			_mobile: {
				gap: 'space.24',
				width: 'calc(100% + 2rem)',
				marginLeft: '[-1rem]',
				paddingRight: 'space.16',
				'& > *:first-child': {
					marginLeft: 'space.16',
				},
			},
		},
	},
});
