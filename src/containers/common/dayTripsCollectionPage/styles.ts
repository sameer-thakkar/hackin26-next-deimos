import { sva } from '@headout/pixie/css';

export const dayTripsCollectionPageRecipe = sva({
	slots: [
		'root',
		'reviewSectionContainer',
		'floatingActionButtonContainer',
		'floatingActionButton',
		'collectionPageContainer',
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
		},
		floatingActionButtonContainer: {
			width: '100vw',
			display: 'flex',
			justifyContent: 'center',
			position: 'fixed',
			left: 0,
			zIndex: 1,
			bottom: 0,
			transition:
				'transform 0.2s cubic-bezier(0, 0, 0.3, 1), bottom 0.2s cubic-bezier(0.7, 0, 0, 1)',
		},
		floatingActionButton: {
			width: 'auto',
			boxShadow:
				'0px -2px 2px 0px rgba(255, 255, 255, 0.20) inset, 0px 2px 12px -2px rgba(0, 0, 0, 0.20)',
		},
	},
	variants: {
		isDesktop: {
			false: {
				root: {
					paddingY: 'space.24',
				},
				reviewSectionContainer: {
					marginTop: 'space.40',
				},
			},
			true: {
				collectionPageContainer: {
					maxWidth: '75rem',
					minWidth: '63.5rem',
				},
			},
		},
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
	],
});
