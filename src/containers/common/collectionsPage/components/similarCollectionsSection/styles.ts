import { sva } from '@headout/pixie/css';

export const pageSectionOverrideStyles = sva({
	slots: ['root', 'content'],
	base: {
		content: {
			_mobile: {
				marginX: '[0]',
			},
		},
		root: {
			maxWidth: '[75rem]',
			minWidth: '[62.5rem]',
			marginX: 'auto',
			paddingY: 'space.48',
			gap: '[28px]',
			marginBottom: '[0!]',

			'& .custom-swiper-slides-wrapper': {
				paddingTop: 'space.4',
				overflowY: 'hidden',
			},

			_mobile: {
				maxWidth: '[100vw]',
				minWidth: 'unset',
				marginX: '[0]',
				gap: 'space.24',
				paddingY: '[2.25rem]',
				marginBottom: '[0]',
			},
		},
	},
}).raw();

export const swiperOverrideStyles = sva({
	slots: ['slide', 'root'],
	base: {
		slide: {
			_desktop: {
				paddingTop: 'space.4',
			},
			_mobile: {
				scrollSnapAlign: 'start',
			},
		},
		root: {
			overflowY: 'visible',

			_mobile: {
				width: '[100%]',
				scrollSnapType: 'x mandatory',
			},
		},
	},
}).raw();

export const pageSectionHeadingRightElementStyles = sva({
	slots: ['root'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'center',
		},
	},
});

export const similarCollectionsSectionStyles = sva({
	slots: [
		'slide',
		'bgContainer',
		'skeletonContainer',
		'skeletonHeading',
		'skeletonWrapper',
	],
	base: {
		slide: {
			display: 'flex',
			justifyContent: 'center',
		},
		bgContainer: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
			background: 'semantic.surface.light.grey.2',

			_mobile: {
				marginTop: '[0]',
			},
		},
		skeletonContainer: {
			maxWidth: '[75rem]',
			minWidth: '[62.5rem]',
			marginX: 'auto',
			display: 'flex',
			flexDirection: 'column',
			gap: '[28px]',
			paddingY: 'space.48',

			_mobile: {
				maxWidth: '[100vw]',
				minWidth: 'unset',
				marginX: '[0]',
				paddingY: '[2.25rem]',
				gap: 'space.24',
			},
		},
		skeletonHeading: {
			_mobile: {
				height: '[24px]',
				paddingX: 'space.16',
			},
			_desktop: {
				height: '[32px]',
			},
		},
		skeletonWrapper: {
			display: 'flex',
			gap: 'space.16',

			_mobile: {
				overflowX: 'hidden',
				paddingX: 'space.16',
			},
		},
	},
});
