import { sva } from '@headout/pixie/css';

export const poiHolidayBannerStylesRecipe = sva({
	slots: ['root', 'list', 'listItem'],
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
		listItem: {
			display: 'flex',
			alignItems: 'start',
			gap: 'space.6',
			whiteSpace: 'wrap',
			position: 'relative',
			paddingLeft: 'space.10',

			_before: {
				content: '""',
				position: 'absolute',
				top: '[0.5rem]',
				left: '0',
				height: '[4px]',
				width: '[4px]',
				background: 'semantic.text.grey.2',
				borderRadius: 'radius.2',
			},
		},
	},
});
