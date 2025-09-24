import { css, sva } from '@headout/pixie/css';

export const topAttractionsSectionContainerStyles = sva({
	slots: ['container', 'cardContainer', 'skeletonContainer'],
	base: {
		container: {
			marginBlockEnd: 'space.48',
		},
		cardContainer: {
			width: '16.875rem',
			maxWidth: '16.875rem',
			minWidth: '16.875rem',
		},
		skeletonContainer: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.20',
		},
	},
});

export const pageSectionContentOverrideStyles = css.raw({
	'@media (max-width: 768px)': {
		margin: '0',
	},
});
