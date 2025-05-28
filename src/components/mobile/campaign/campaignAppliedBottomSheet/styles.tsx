import { sva } from '@headout/pixie/css';

export const campaignBottomSheetStyles = sva({
	slots: [
		'container',
		'content',
		'title',
		'closeButton',
		'list',
		'discountHighlightText',
	],
	base: {
		container: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.32',
			alignItems: 'start',
			marginTop: 'space.24',
			padding: 'space.16',
		},
		content: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.12',
			alignItems: 'start',
		},
		title: {
			textStyle: 'Semantics/Heading/Medium',
		},
		closeButton: {
			position: 'absolute',
			top: 'space.4',
			right: 'space.4',
			padding: '0',
		},
		list: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.12',
			alignItems: 'start',
			listStyle: 'disc',
			listStylePosition: 'inside',
		},
		discountHighlightText: {
			color: 'semantic.text.positive',
			textStyle: 'Semantics/Heading/Medium',
		},
	},
});
