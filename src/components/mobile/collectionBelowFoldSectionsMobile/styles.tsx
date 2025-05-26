import { cva } from '@headout/pixie/css';

export const collectionBelowFoldSectionsMobileStylesRecipe = cva({
	base: {
		margin: '[0 token(spacing.space.16)]',
		display: 'flex',
		flexDirection: 'column',

		'& .product-list-wrapper, .product-grid-wrapper': {
			padding: '0',
		},

		'& .core-section-header-container': {
			padding: '0',
		},

		'& .mweb-container': {
			'& .heading-text': {
				marginInline: 'space.16 !important',
			},

			'& .carousel-card': {
				_first: {
					marginInlineStart: 'space.16 !important',
				},
				scrollMarginLeft: 'space.16 !important',
			},
		},
	},
	variants: {
		type: {
			exploreCollections: {
				margin: '[token(spacing.space.32) token(spacing.space.16) 0 token(spacing.space.16)]',
			},
			aboutPoi: {
				marginBlockStart: 'space.48',
				marginBlockEnd: 'space.16',

				'& .feed-section-header-title': {
					textStyle: 'Semantics/Heading/Medium !important',
				},
			},
			whyVisit: {
				marginBlockStart: 'space.16',
				marginBlockEnd: 'space.875',
				marginInline: '0',
				marginLeft: '0',
				marginRight: '0',
			},
			highlights: {
				marginBlockStart: 'space.16',
				marginBlockEnd: 'space.14',
				marginInline: '0',
				marginLeft: '0',
				marginRight: '0',
			},
			blogsSection: {
				margin: 0,
			},
			breadCrumbContainer: {
				margin: '[0 0 token(spacing.space.32)]',

				'& ol': {
					paddingLeft: 'space.16 !important',
				},
			},
			thingsToDoSection: {
				margin: '[0 token(spacing.space.16)]',
			},
			topAttractionSection: {
				margin: '0',
			},
			longFormContent: {
				margin: '0',
			},
		},
		consumer: {
			default: {},
			entertainmentCollection: {
				'& .blogs-section-container': {
					marginTop: 'space.32 !important',

					'& .blogs-section-title': {
						marginLeft: 'space.16',
					},

					'& .section-heading': {
						marginLeft: '[0 !important]',
					},

					'& .revamped-blogs-grid': {
						paddingLeft: 'space.16 !important',
						paddingRight: 'space.16 !important',
					},
				},
			},
		},
	},
	defaultVariants: {
		consumer: 'default',
	},
	compoundVariants: [
		{
			consumer: 'entertainmentCollection',
			type: 'thingsToDoSection',
			css: {
				margin: '0',

				'& .feed-section-header-title': {
					textStyle: 'Semantics/Heading/Regular !important',
				},
			},
		},
		{
			consumer: 'entertainmentCollection',
			type: 'topAttractionSection',
			css: {
				'& .core-section-header-container': {
					paddingLeft: 'space.16 !important',
					paddingRight: 'space.16 !important',
				},
			},
		},
		{
			consumer: 'entertainmentCollection',
			type: 'longFormContent',
			css: {
				'& .long-form-wrapper': {
					paddingLeft: 'space.16 !important',
					paddingRight: 'space.16 !important',
				},
			},
		},
	],
});

export const feedSectionContainerStylesRecipe = cva({
	base: {
		margin: '[0 0 token(spacing.space.48)]',
		position: 'relative',

		'& .feed-section-header-title': {
			textStyle: 'Semantics/Heading/Regular !important',
			maxWidth: 'calc(100dvw - 130px)',
		},

		'& .core-section-header': {
			margin: '[0 token(spacing.space.16) token(spacing.space.24)]',
		},

		'& > .view-all .nearby-cities-see-all': {
			top: 'space.4',
			right: 'space.16',
		},

		'& .circular-categories-wrapper': {
			padding: '[0 token(spacing.space.16) token(spacing.space.10)]',
		},
	},
});
