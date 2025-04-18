import { sva } from '@headout/pixie/css';

export const collectionsPageRecipe = sva({
	slots: ['floatingActionButtonContainer', 'floatingActionButton'],
	base: {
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
	},
	variants: {
		showFloatingActionButton: {
			true: {
				floatingActionButtonContainer: {
					transform: 'translateY(-5rem)',
				},
			},
			false: {
				floatingActionButtonContainer: {
					transform: 'translateY(10rem)',
				},
			},
		},
	},
});
