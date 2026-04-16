import { css } from '@headout/pixie/css';

// SimilarCollections uses a full-bleed background with internal paddingTop
// for spacing — negate the gap wrapper contribution so it controls its own spacing.
// Only apply when ProTipsSection is rendered (detected via :has selector on parent).
export const similarCollectionsWrapperStyles = css({
	':has([data-section="pro-tips"]) &': {
		marginTop: '[calc(-1 * token(spacing.space.48))]',

		_mobile: {
			marginTop: '[-2.25rem]',
		},
	},
});

export const entertainmentBlogsSectionWrapperStyles = css({
	marginTop: 'space.48',
	_mobile: {
		marginTop: '[2.25rem]',
	},
});
