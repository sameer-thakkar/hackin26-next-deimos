import { sva } from '@headout/pixie/css';

export const titleSectionStyles = sva({
	slots: ['root', 'heading', 'subtext'],

	base: {
		root: {
			marginBottom: 'space.20',
		},
		heading: {
			textStyle: 'heading.large',
			color: 'semantic.text.grey.2',
			marginBottom: 'space.6',
		},
		subtext: {
			textStyle: 'ui.label.large',
			color: 'semantic.text.grey.2',
		},
	},

	variants: {
		isMobile: {
			true: {
				root: {
					marginBottom: 'space.12',
				},
				heading: {
					textStyle: 'heading.regular',
				},
				subtext: {
					textStyle: 'ui.label.regular',
				},
			},
		},
	},

	defaultVariants: {
		isMobile: false,
	},
});
