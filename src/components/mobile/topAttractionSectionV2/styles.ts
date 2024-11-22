import { sva } from '@headout/pixie/css';

export const topAttrCarouselContainerStyles = sva({
	slots: ['container', 'cardContainer'],
	base: {
		container: {
			marginBlockEnd: 'space.48',
			'& .core-section-header-container': {
				marginBlockEnd: 'space.12',
				position: 'relative',
				zIndex: 1,
			},
		},
		cardContainer: {
			width: '16.875rem',
			maxWidth: '16.875rem',
			minWidth: '16.875rem',
		},
	},
});
