import { sva } from '@headout/pixie/css';

export const noSearchResultsStyles = sva({
	slots: ['root', 'illustration', 'image', 'textBlock', 'title', 'subtitle'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			gap: 'space.16',
			width: '[100%]',
			maxWidth: '[24.75rem]',
			marginInline: 'auto',
			textAlign: 'center',
		},
		illustration: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			gap: 'space.20',
			paddingBlock: 'space.16',
		},
		image: {
			width: '[100%]',
			maxWidth: '[24.75rem]',
			height: 'auto',
		},
		textBlock: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			gap: 'space.4',
		},
		title: {
			textStyle: 'heading.regular',
			color: 'semantic.text.grey.1',
		},
		subtitle: {
			textStyle: 'para.regular',
			color: 'semantic.text.grey.2',
		},
	},
});
