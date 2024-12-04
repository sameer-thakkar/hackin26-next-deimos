import { sva } from '@headout/pixie/css';

export const dayTripsCollectionPageRecipe = sva({
	slots: [
		'root',
		'breadCrumbContainer',
		'reviewSectionContainer',
		'floatingActionButtonContainer',
		'floatingActionButton',
		'collectionPageContainer',
		'belowFoldSectionsContainer',
	],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			justifyContent: 'center',
		},
		reviewSectionContainer: {
			width: '100vw',

			'& #review-section-wrapper': {
				marginBottom: '0 !important',
			},
		},
		floatingActionButtonContainer: {
			width: '100vw',
			display: 'flex',
			justifyContent: 'center',
			position: 'fixed',
			left: 0,
			zIndex: 3,
			bottom: 0,
			transition:
				'transform 0.2s cubic-bezier(0, 0, 0.3, 1), bottom 0.2s cubic-bezier(0.7, 0, 0, 1)',
		},
		floatingActionButton: {
			width: 'auto',
			boxShadow:
				'0px -2px 2px 0px rgba(255, 255, 255, 0.20) inset, 0px 2px 12px -2px rgba(0, 0, 0, 0.20)',
		},
		belowFoldSectionsContainer: {
			width: '100vw',
			'& #pro-tips-section': {
				marginTop: '0 !important',
			},
			'& #top-attraction-section-wrapper': {
				marginTop: '0 !important',
			},
		},
	},
	variants: {
		isDesktop: {
			false: {
				collectionPageContainer: {
					paddingY: 'space.32',
				},
				reviewSectionContainer: {
					marginTop: 'space.40',
				},
				breadCrumbContainer: {
					width: '100%',
					margin: '0',
					marginTop: 'space.8',

					'& ol': {
						padding: '0 token(spacing.space.16) !important',
					},
				},
			},
			true: {
				collectionPageContainer: {
					maxWidth: '75rem',
					minWidth: '63.5rem',
				},
				breadCrumbContainer: {
					width: '100%',
					maxWidth: '75rem',
					minWidth: '62.5rem',
					margin: '2rem auto 0',
				},
			},
		},
		hasReviews: { true: {}, false: {} },
		showFloatingActionButton: { true: {}, false: {} },
	},
	compoundVariants: [
		{
			isDesktop: true,
			showFloatingActionButton: true,
			css: {
				floatingActionButtonContainer: {
					transform: 'translateY(-2rem)',
				},
			},
		},
		{
			isDesktop: true,
			showFloatingActionButton: false,
			css: {
				floatingActionButtonContainer: {
					bottom: '-space.48',
				},
			},
		},
		{
			isDesktop: false,
			showFloatingActionButton: true,
			css: {
				floatingActionButtonContainer: {
					transform: 'translateY(-5rem)',
				},
			},
		},
		{
			isDesktop: false,
			showFloatingActionButton: false,
			css: {
				floatingActionButtonContainer: {
					bottom: 0,
				},
			},
		},
		{
			hasReviews: false,
			isDesktop: true,
			css: {
				reviewSectionContainer: {
					marginTop: '[4.5rem] !important',
				},
			},
		},
	],
});
