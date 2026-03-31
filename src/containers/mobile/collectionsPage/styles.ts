import { css, sva } from '@headout/pixie/css';

export const whitelabelBreadCrumbStyle = css({ mb: '[6rem]' });

export const collectionsPageRecipe = sva({
	slots: [
		'root',
		'revampedCardSection',
		'breadCrumbWrapper',
		'belowFoldWrapper',
	],
	base: {
		root: {
			display: 'flex',
			flex: 1,
			flexDirection: 'column',
			justifyContent: 'flex-start',
			overflowX: 'hidden',
		},
		revampedCardSection: {
			paddingTop: 'space.32',
			paddingBottom: '[0]',
			paddingX: 'space.16',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.24',
		},
		breadCrumbWrapper: {
			marginY: 'space.32',
			paddingInline: 'space.24',
		},
		belowFoldWrapper: {
			display: 'flex',
			flexDirection: 'column',
			gap: '[2.25rem]',
			'& > *:empty': {
				display: 'none',
			},
		},
	},
});
