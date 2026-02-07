import { sva } from '@headout/pixie/css';

export const contentSlideStyles = sva({
	slots: ['root', 'textContainer', 'title', 'description'],

	base: {
		root: {
			width: '100%',
			height: '100%',
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'flex-start',
			boxSizing: 'border-box',
		},

		textContainer: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.8',
		},

		title: {
			textStyle: 'display.regular',
			color: 'semantic.text.white',
		},

		description: {
			textStyle: 'para.large',
			color: 'semantic.text.white.translucent',
		},
	},

	variants: {
		isMobile: {
			true: {
				textContainer: {
					gap: 'space.4',
				},
				title: {
					textStyle: 'heading.regular',
				},
				description: {
					textStyle: 'para.regular',
				},
			},
		},
	},

	defaultVariants: {
		isMobile: false,
	},
});
