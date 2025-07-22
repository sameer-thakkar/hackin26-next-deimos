import { sva } from '@headout/pixie/css';

export const callUsStylesRecipe = sva({
	slots: ['subtitleContainer', 'subtitleLink'],
	base: {
		subtitleContainer: {
			color: 'core.grey.700',
			textStyle: 'ui.paragraph.small',
			'@media (min-width: 768px)': {
				color: 'core.grey.900',
				textStyle: 'ui.paragraph.medium',
			},
		},
		subtitleLink: {
			display: 'inline-block',
		},
	},
});
