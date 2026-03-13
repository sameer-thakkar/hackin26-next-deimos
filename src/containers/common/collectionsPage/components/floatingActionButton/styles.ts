import { sva } from '@headout/pixie/css';

export const floatingActionButtonRecipe = sva({
	slots: ['container', 'button'],
	base: {
		container: {
			width: '100vw',
			display: 'flex',
			justifyContent: 'center',
			position: 'fixed',
			left: '[0]',
			// zIndex 3 to stay above product cards but below modals/overlays
			zIndex: '[3]',
			bottom: '[0]',
			transition:
				'transform 0.2s cubic-bezier(0, 0, 0.3, 1), bottom 0.2s cubic-bezier(0.7, 0, 0, 1)',
		},
		button: {
			width: 'auto',
			boxShadow:
				'0px -2px 2px 0px rgba(255, 255, 255, 0.20) inset, 0px 2px 12px -2px rgba(0, 0, 0, 0.20)',
		},
	},
	variants: {
		isVisible: {
			true: {},
			false: {},
		},
		isMobile: {
			true: {},
			false: {},
		},
	},
	compoundVariants: [
		{
			isVisible: true,
			isMobile: true,
			css: {
				container: {
					transform: '[translateY(-5rem)]',
				},
			},
		},
		{
			isVisible: false,
			isMobile: true,
			css: {
				container: {
					transform: '[translateY(10rem)]',
				},
			},
		},
		{
			isVisible: true,
			isMobile: false,
			css: {
				container: {
					transform: '[translateY(-2rem)]',
				},
			},
		},
		{
			isVisible: false,
			isMobile: false,
			css: {
				container: {
					bottom: '-space.48',
				},
			},
		},
	],
});
