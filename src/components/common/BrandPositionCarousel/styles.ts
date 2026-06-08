import { sva } from '@headout/pixie/css';

export const brandPositionCarouselStyles = sva({
	slots: ['root', 'content'],
	base: {
		root: {
			marginBlockEnd: '[0]',
			_desktop: {
				maxWidth: '[75rem]',
				marginX: 'auto',
			},
			_mobile: {
				overflowX: 'hidden',
			},
		},
		content: {
			_mobile: {
				margin: '[0]',
			},
		},
	},
	variants: {
		variant: {
			default: {},
			cityPageMweb: {
				root: {
					marginBlockEnd: 'space.56',
				},
				content: {
					_mobile: {
						marginInlineStart: '[0]!',
					},
				},
			},
			globalHomeMweb: {
				root: {
					marginBlockEnd: 'space.48',
				},
				content: {
					_mobile: {
						marginInlineStart: '[0]!',
					},
				},
			},
			globalHomeDesktop: {
				root: {
					marginBlockEnd: 'space.64',
				},
			},
			cityPageDesktop: {
				root: {
					marginBlockEnd: 'space.64',
				},
			},
		},
	},
	defaultVariants: {
		variant: 'default',
	},
});
