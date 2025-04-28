import { cva } from '@headout/pixie/css';

export const saveCardCheckboxRecipe = cva({
	base: {
		transition: 'opacity 300ms ease-in-out, transform 300ms ease-in-out',
		willChange: 'transform, opacity',
	},
	variants: {
		isVisible: {
			true: {
				opacity: 1,
				transform: 'translateY(0)',
			},
			false: {
				opacity: 0,
				transform: 'translateY(-16px)',
			},
		},
	},
	defaultVariants: {
		isVisible: false,
	},
});
