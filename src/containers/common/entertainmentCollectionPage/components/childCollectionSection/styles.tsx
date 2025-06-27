import { css, sva } from '@headout/pixie/css';

export const childCollectionSectionStylesRecipe = sva({
	slots: ['root', 'titleContainer'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
			gap: 'space.32',

			'@media (max-width: 768px)': {
				gap: 'space.16',
			},
		},
		titleContainer: {
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			width: '100%',

			'@media (max-width: 768px)': {
				paddingLeft: 'space.16',
			},
		},
	},
});

export const verticalProductCardRootOverrideStyles = css.raw({
	marginRight: 'space.16',
	maxWidth: '[9.75rem]',

	'@media (max-width: 768px)': {
		maxWidth: 'calc((100vw - 32px) / 2 - 12px)',
	},

	'@media (min-width: 768px)': {
		marginRight: 'space.24',
		maxWidth: 'unset',
	},
});

export const swiperWrapperOverrideStyles = css.raw({
	paddingLeft: 'space.16',
	overflowY: 'hidden',

	'@media (min-width: 768px)': {
		paddingTop: '[0.1875rem]', // allow for hover effect to work
		width: '[calc(100% + 24px) !important]',
		paddingLeft: 0,
	},
});
