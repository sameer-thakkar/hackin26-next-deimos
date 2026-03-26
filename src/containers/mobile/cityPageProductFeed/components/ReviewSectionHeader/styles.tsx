import { sva } from '@headout/pixie/css';

export const reviewSectionHeaderStyles = sva({
	slots: ['container', 'icon', 'text'],
	base: {
		container: {
			display: 'flex',
			alignItems: 'center',
			position: 'relative',
			width: '100%',
			paddingTop: 'space.24',
			paddingStart: 'space.16',
		},
		text: {
			color: 'semantic.text.grey.2',
			textStyle: 'heading.regular',
			paddingRight: 'space.80',
		},
		icon: {
			position: 'absolute',
			end: 'space.16',
		},
	},
});
