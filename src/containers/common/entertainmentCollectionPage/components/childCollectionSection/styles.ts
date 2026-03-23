import { css, sva } from '@headout/pixie/css';

export const childCollectionSectionStylesRecipe = sva({
	slots: ['root', 'titleContainer'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
			gap: 'space.32',

			_mobile: {
				gap: 'space.16',
			},
		},
		titleContainer: {
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			width: '100%',

			_mobile: {
				paddingLeft: 'space.16',
			},
		},
	},
});

export const verticalProductCardRootOverrideStyles = css.raw({
	marginRight: 'space.16',
	maxWidth: '[9.75rem]',

	_mobile: {
		maxWidth: 'calc((100vw - 32px) / 2 - 12px)',
	},

	_desktop: {
		marginRight: 'space.24',
		maxWidth: 'unset',
	},
});

export const verticalProductCardPosterOverrideStyles = css.raw({
	height: 'auto !important',
	width: '100%',
	aspectRatio: '[0.67]',
});

export const swiperWrapperOverrideStyles = css.raw({
	paddingLeft: 'space.16',
	overflowY: 'hidden',
	alignItems: 'flex-start',

	_desktop: {
		paddingTop: '[0.1875rem]', // allow for hover effect to work
		width: '[calc(100% + 24px)!]',
		paddingLeft: '[0]',
	},
});

export const shimmerRowStyles = css({
	display: 'flex',
	columnGap: 'space.16',
	overflow: 'hidden',
	paddingLeft: 'space.16',
	_desktop: {
		columnGap: 'space.24',
		paddingLeft: '[0]',
	},
});
