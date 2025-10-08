import { css, sva } from '@headout/pixie/css';

export const guideProfilesModalStyles = sva({
	slots: [
		'root',
		'mainContent',
		'sectionTitle',
		'sectionTitle',
		'sectionSubtitle',
		'closeButtonContainer',
		'reviewsSectionWrapper',
	],
	base: {
		root: {
			width: '[543px]',
			height: '[566px]',
			borderRadius: 'radius.12 !important',
		},
		sectionTitle: {
			color: 'core.grey.900',
			textStyle: 'heading.large',
			marginBottom: 'space.4',
		},
		sectionSubtitle: {
			color: 'core.grey.800',
			textStyle: 'para.regular',
			margin: '0 auto token(spacing.space.8)',
			maxWidth: '[318px]',
		},
		closeButtonContainer: {
			position: 'absolute',
			top: 'space.4',
			right: 'space.4',
		},
	},
	variants: {
		isMobile: {
			true: {
				mainContent: {
					width: '100vw',
					padding:
						'[token(spacing.space.32) token(spacing.space.16) 0]',
				},
				sectionTitle: {
					textStyle: 'heading.medium',
				},
				sectionSubtitle: {
					textStyle: 'para.regular',
					margin: '0 auto token(spacing.space.12)',
					maxWidth: '[270px]',
				},
				reviewsSectionWrapper: {
					marginRight: '-space.16',
				},
			},
			false: {},
		},
	},
});

export const closeButtonStyles = css.raw({
	border: 'none',
});

export const swiperWrapperStyles = css.raw({
	marginLeft: '-space.24',
	width: 'calc(100% + token(spacing.space.48))', // 48px is the sum of the left and right padding and used to make it full width of the modal
	'& .custom-swiper-slide': {
		scrollMarginLeft: 'space.24',
		_first: {
			paddingLeft: 'space.24',
			boxSizing: 'content-box',
		},
		_last: {
			paddingRight: 'space.24',
			boxSizing: 'content-box',
		},
	},
});
