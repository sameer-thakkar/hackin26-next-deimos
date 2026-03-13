import { css, sva } from '@headout/pixie/css';

export const pageSectionOverrideStyles = sva({
	slots: ['root', 'content'],
	base: {
		root: {
			width: '[100%]',
			maxWidth: '[75rem]',
			marginBottom: '[0]',
			marginX: 'auto',
			paddingX: '[0]',
			paddingTop: '[0]',

			_mobile: {
				maxWidth: '[100%]',
			},
		},
		content: {
			marginX: '[0!]',

			_mobile: {
				paddingX: 'space.16',
			},
		},
	},
});

export const blogCardCarouselOverrideStyles = {
	container: css.raw({ paddingBottom: '[0]' }),
};

export const loadingPlaceholderStyle = css({
	minHeight: '[570px]',

	_mobile: {
		minHeight: '[600px]',
	},
});
