import { cva, sva } from '@headout/pixie/css';

export const thingsToDoSectionStylesRecipe = sva({
	className: 'thingsToDoSection',
	slots: ['root', 'heading', 'horizontalTabSection', 'subcategoryContainer'],
	base: {
		root: {
			maxWidth: '[75rem]',
			minWidth: '[62.5rem]',
			margin: '[4.5rem auto 0 auto]',
			display: 'flex',
			flexDirection: 'column',
			width: '100%',

			'& details': {
				borderTop: 'none',
				borderBottom: '[1px solid token(core.grey.300)]',
				paddingBottom: 'space.24',
				paddingTop: 0,
				marginBottom: 'space.16',

				'& summary': {
					paddingTop: 0,

					_focusVisible: {
						outline: '[0.125rem solid]',
						outlineOffset: '[0.125rem]',
						borderRadius: '[0.25rem]',
					},
				},

				'&[open]': {
					'& .heading': {
						marginBottom: 'space.16',
					},

					'& .thingsToDoSection__horizontalTabSection': {
						marginTop: 'space.8',
					},
				},
			},

			'@media (max-width: 768px)': {
				position: 'relative',
				minWidth: 'unset',
				width: '100dvw',
				maxWidth: '100dvw',
				margin: '[token(spacing.space.48) -50dvw]',
				left: '50%',
				right: '50%',
			},
		},
		heading: {
			textStyle: 'Semantics/Heading/Large',
			color: 'core.grey.800',

			'@media (max-width: 768px)': {
				textStyle: 'Semantics/Heading/Regular',
				margin: 0,
			},
		},
		horizontalTabSection: {
			marginTop: '[2rem]',

			'@media (max-width: 768px)': {
				marginTop: '[1.5rem]',
			},
		},
	},
	variants: {
		showStarredCategories: {
			true: {
				root: {},
				heading: {
					margin: 0,
				},
				horizontalTabSection: {
					marginLeft:
						'[-var(--pagePadding, token(spacing.space.16)) !important]',
				},
			},
		},
		// Done this way because passing css variables to styled-components is tedious, would require extensive prop drilling
		mwebPagePadding: {
			'16px': {
				root: {
					'@media (max-width: 768px)': {
						'& .custom-swiper-slides-wrapper': {
							paddingLeft: 'space.16 !important',
						},
					},
				},
				heading: {
					'@media (max-width: 768px)': {
						paddingLeft: 'space.16',
					},
				},
				subcategoryContainer: {
					'@media (max-width: 768px)': {
						paddingLeft: 'space.16 !important',
						paddingRight: 'space.16 !important',
					},
				},
			},
			'24px': {
				root: {
					'@media (max-width: 768px)': {
						'& .custom-swiper-slides-wrapper': {
							paddingLeft: 'space.24 !important',
						},
					},
				},
				heading: {
					'@media (max-width: 768px)': {
						paddingLeft: 'space.24',
					},
				},
				subcategoryContainer: {
					'@media (max-width: 768px)': {
						paddingLeft: 'space.24 !important',
						paddingRight: 'space.24 !important',
					},
				},
			},
		},
	},
});

export const starredCategoriesWrapperOverrideStyles = cva({
	base: {
		'@media (max-width: 768px)': {
			paddingLeft: 'space.16 !important',
			paddingRight: 'space.16 !important',
		},
	},
	variants: {
		mwebPagePadding: {
			'16px': {
				base: {
					'@media (max-width: 768px)': {
						paddingLeft: 'space.16 !important',
						paddingRight: 'space.16 !important',
					},
				},
			},
			'24px': {
				base: {
					'@media (max-width: 768px)': {
						paddingLeft: 'space.24 !important',
						paddingRight: 'space.24 !important',
					},
				},
			},
		},
	},
});
