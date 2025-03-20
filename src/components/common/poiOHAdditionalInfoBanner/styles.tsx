import { sva } from '@headout/pixie/css';

export const poiOHAdditionalInfoBannerStylesRecipe = sva({
	slots: ['root', 'list'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			background: 'core.grey.100',
			paddingX: 'space.16',
			paddingY: 'space.12',
			height: '[100%]',

			'@media only screen and (min-width: 768px)': {
				paddingY: 'space.16',
			},
		},
		list: {
			listStyle: 'none',
			maxWidth: '[47rem]',
		},
	},
});
