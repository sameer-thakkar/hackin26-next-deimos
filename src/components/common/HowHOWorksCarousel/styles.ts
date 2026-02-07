import { sva } from '@headout/pixie/css';

export const HowHOWorksCarouselStyles = sva({
	slots: [
		'container',
		'bannerContainer',
		'borderOverlay',
		'contentSwiperWrapper',
		'contentSwiperInner',
		'imageFrame',
	],

	base: {
		container: {
			width: '75rem', // 1200px
			margin: '0 auto',
		},

		bannerContainer: {
			position: 'relative',
			width: '100%',
			height: '22.8125rem', // 365px
			borderRadius: 'radius.16',
			overflow: 'hidden',
			display: 'flex',
		},

		borderOverlay: {
			position: 'absolute',
			top: '0',
			left: '0',
			right: '0',
			bottom: '0',
			borderRadius: 'radius.16',
			boxShadow: '[inset 0 0 0 1px rgba(0, 0, 0, 0.05)]',
			pointerEvents: 'none',
			zIndex: '10',
		},

		contentSwiperWrapper: {
			flex: '1',
			maxWidth: '34.5rem', // 552px (1200px - 648px)
			height: '100%',
			position: 'relative',
			zIndex: '1',
			overflow: 'hidden',
			padding: 'space.32',
		},

		contentSwiperInner: {
			position: 'relative',
			width: '100%',
			height: '100%',
			zIndex: '1',

			'& > div': {
				height: '100%',
			},
		},

		imageFrame: {
			width: '40.5rem', // 648px
			height: '22.8125rem', // 365px
			position: 'relative',
			backgroundColor: 'semantic.bg.grey.2',
			flexShrink: '0',
			overflow: 'hidden',
		},
	},

	variants: {
		isMobile: {
			true: {
				container: {
					width: '100%',
					paddingX: 'space.16',
				},
				bannerContainer: {
					flexDirection: 'column',
					height: 'auto',
				},
				contentSwiperWrapper: {
					maxWidth: '100%',
					minHeight: '[164px]',
					padding: 'space.16',
					borderTopLeftRadius: 'radius.16',
					borderTopRightRadius: 'radius.16',
					borderBottomLeftRadius: '0',
					borderBottomRightRadius: '0',
				},
				imageFrame: {
					width: '100%',
					height: 'auto',
					aspectRatio: '648/365',
				},
			},
		},
	},

	defaultVariants: {
		isMobile: false,
	},
});
