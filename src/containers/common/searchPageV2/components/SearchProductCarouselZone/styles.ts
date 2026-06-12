import { css } from '@headout/pixie/css';

export const carouselOverrideStyles = {
	root: css.raw({
		gap: '[22px]',
		_mobile: {
			gap: 'space.16',
		},
	}),
	headerRow: css.raw({
		_mobile: {
			paddingInline: 'space.16',
		},
	}),
	swiperOverrideStyles: {
		slide: css.raw({
			paddingTop: 'space.2',
			overflowY: 'hidden',
		}),
	},
} as const;
