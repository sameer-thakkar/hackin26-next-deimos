import { sva } from '@headout/pixie/css';

export const collectionsPageRecipe = sva({
	slots: ['root', 'breadCrumbWrapper', 'belowFoldWrapper'],
	base: {
		root: {
			display: 'flex',
			flex: 1,
			flexDirection: 'column',
			justifyContent: 'flex-start',
			marginBottom: 'space.48',
			position: 'relative',
		},
		breadCrumbWrapper: {
			maxWidth: '[75rem]',
			marginX: 'auto',
			marginTop: 'space.48',
			marginBottom: '0',
		},
		belowFoldWrapper: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.48',
			'& > *:empty': {
				display: 'none',
			},
		},
	},
});
