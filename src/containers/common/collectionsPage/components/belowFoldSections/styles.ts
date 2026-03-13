import { css } from '@headout/pixie/css';

// SimilarCollections uses a full-bleed background with internal paddingTop
// for spacing — negate the gap wrapper contribution so it controls its own spacing.
export const similarCollectionsWrapperStyles = css({
	marginTop: '[calc(-1 * token(spacing.space.48))]',

	_mobile: {
		marginTop: '[-2.25rem]',
	},
});

export const entertainmentBlogsSectionWrapperStyles = css({
	marginTop: 'space.48',
	_mobile: {
		marginTop: '[2.25rem]',
	},
});
