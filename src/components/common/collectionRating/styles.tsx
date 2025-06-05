import { sva } from '@headout/pixie/css';

export const ratingsOhStylesRecipe = sva({
	slots: [
		'root',
		'collectionRatings',
		'averageRating',
		'ratingsCount',
		'ohTag',
	],
	base: {
		root: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.16',
			marginBottom: 'space.8',
			'& svg': {
				marginTop: 'space.2',
			},
		},
		collectionRatings: {
			display: 'flex',
			alignItems: 'center',
			columnGap: 'space.4',
			// @ts-expect-error: need this property
			'webkit-box-align': 'center',
			'@media (min-width: 768px)': {
				marginTop: 'space.16',
			},
		},

		averageRating: {
			color: 'core.candy.600',
			textStyle: 'ui.label.medium.heavy',

			'@media only screen and (min-width: 768px)': {
				textStyle: 'ui.label.large.heavy',
			},
		},

		ratingsCount: {
			color: 'core.grey.700',
			textStyle: 'ui.label.small',

			'@media only screen and (min-width: 768px)': {
				textStyle: 'ui.label.large',
			},
		},
		ohTag: {
			position: 'relative',
			_before: {
				content: '""',
				display: 'block',
				position: 'absolute',
				left: '[-0.5rem]',
				top: '[0.25rem]',
				height: '[0.75rem]',
				borderLeft: '[1px solid core.grey.300]',
			},
		},
	},
	variants: {
		showCollectionRating: {
			false: {
				ohTag: {
					_before: {
						display: 'none',
					},
				},
			},
		},
	},
});
