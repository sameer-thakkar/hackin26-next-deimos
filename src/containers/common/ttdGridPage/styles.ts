import { css } from '@headout/pixie/css';

export const pageWrapperStyle = css({
	width: '[100%]',
	maxWidth: '[75rem]',
	marginInline: '[auto]',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	paddingTop: 'space.24',
	paddingBottom: '[100px]',
	_mobile: {
		paddingTop: 'space.24',
		paddingBottom: 'space.48',
	},
});

export const contentContainerStyle = css({
	_mobile: {
		paddingInline: 'space.16',
	},
});

export const pageTitleStyle = css({
	marginBottom: 'space.32',
	_mobile: {
		marginBottom: 'space.14',
	},
});

export const gridSectionStyle = css({
	width: '[100%]',
	_mobile: {
		marginInline: '[calc(-1 * token(spacing.space.16))]',
		width: '[calc(100% + 2 * token(spacing.space.16))]',
	},
});

export const productCardGridOverrideStyles = {
	grid: {
		marginTop: '[0]!',
		gap: 'space.24!',
		_mobile: {
			marginTop: '[0]!',
			padding: '[0]!',
			gap: '[0]!',
		},
	},
};

/**
 * Vertical stack of all below-fold sections. The flex `gap` is the single source
 * of inter-section spacing (each section neutralises its own intrinsic margins),
 * and `alignItems: center` centers non-full-width children (e.g. `InViewTracker`).
 */
export const belowFoldSectionsStyle = css({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	gap: 'space.80',
	width: '[100%]',
	marginTop: 'space.80',
	_mobile: {
		gap: 'space.48',
		marginTop: 'space.48',
	},
});

export const trustMarkersSectionStyle = css({
	_mobile: {
		paddingInline: 'space.16',
	},
});

/** Reviews are intentionally full-bleed, unlike the capped sections above. */
export const reviewSectionStyle = css({
	width: '[100%]',
});

/** Neutralise ReviewSection's intrinsic vertical margin so `gap` owns the spacing. */
export const reviewSectionOverrideStyles = {
	root: {
		marginBlock: '[0]!',
	},
	headingContainer: {},
	heading: {},
	skeletonCarousel: {},
};

export const howItWorksSectionStyle = css({
	width: '[100%]',
});

export const howItWorksCarouselOverrideStyles = {
	bannerContainer: {
		_mobile: {
			borderRadius: 'radius.12',
		},
	},
	borderOverlay: {
		_mobile: {
			borderRadius: 'radius.12',
		},
	},
};
