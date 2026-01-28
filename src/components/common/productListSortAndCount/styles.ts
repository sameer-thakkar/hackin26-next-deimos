import { sva } from '@headout/pixie/css';

export const productListSortAndCountStyles = sva({
	slots: ['container', 'countText', 'sortWrapper'],
	base: {
		container: {
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			width: '100%',
			marginBottom: 'space.24',
		},

		countText: {
			color: 'semantic.text.grey.3',
		},
		sortWrapper: {
			display: 'flex',
			alignItems: 'center',
		},
	},
	variants: {
		isMobile: {
			true: {
				container: {
					paddingX: 'space.16',
					paddingTop: 'space.8',
				},

				countText: {
					textStyle: 'ui.label.regular',
				},
			},
			false: {
				container: {
					flexDirection: 'row',
					gap: 'space.16',
				},

				countText: {},
			},
		},
	},
	defaultVariants: {
		isMobile: false,
	},
});
