import { css, sva } from '@headout/pixie/css';

export const topShowsStylesRecipe = sva({
	slots: ['root', 'productGrid', 'fetchMoreCTAContainer'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.16',
			marginBottom: 'space.40',

			'@media (min-width: 768px)': {
				gap: 'space.32',
			},
		},
		productGrid: {
			display: 'grid',
			gridTemplateColumns: 'repeat(2, 1fr)',
			columnGap: 'space.16',
			rowGap: 'space.24',
			marginBottom: 'space.24',

			'@media (min-width: 768px)': {
				gridTemplateColumns: 'repeat(auto-fill, 180px)',
				justifyContent: 'space-between',
				columnGap: 'space.24',
				rowGap: 'space.48',
				marginBottom: 'space.8',
			},
		},
		fetchMoreCTAContainer: {
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
		},
	},
});

export const verticalProductCardRootOverrideStyles = css.raw({
	minWidth: 0,
	_desktop: {
		width: '[180px !important]',
	},
});

export const verticalProductCardPosterOverrideStyles = css.raw({
	height: 'auto !important',
	width: '100%',
	aspectRatio: '[0.67]',
});
