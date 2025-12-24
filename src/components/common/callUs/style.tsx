import { sva } from '@headout/pixie/css';

export const callUsStylesRecipe = sva({
	slots: ['container', 'subtitleContainer', 'heading', 'subtext'],
	base: {
		subtitleContainer: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.6',
			paddingLeft: 'space.16',
			listStyleType: 'disc',
		},
		container: {
			padding: 'space.12',
			borderRadius: 'radius.8',
			backgroundColor: 'semantic.surface.light.grey.2',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.10',
		},
		heading: {
			color: 'semantic.text.grey.2',
			textStyle: 'ui.label.medium.heavy',
		},
		subtext: {
			textStyle: 'para.regular',
			color: 'semantic.text.grey.2',
		},
	},
});
