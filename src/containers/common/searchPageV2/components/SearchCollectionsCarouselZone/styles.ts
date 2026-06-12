import { css } from '@headout/pixie/css';

export const carouselOverrideStyles = (shouldTranslateLeft?: boolean) => ({
	headerRow: css.raw({
		_mobile: {
			paddingInline: 'space.16',
		},
	}),
	swiperOverrideStyles: {
		...(shouldTranslateLeft && {
			wrapper: css.raw({
				_mobile: {
					transform: '[translateX(-24px)]',
				},
			}),
		}),
		slide: css.raw({
			overflowY: 'hidden',
		}),
	},
});
