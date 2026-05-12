import { sva } from '@headout/pixie/css';

export const hoPromiseCardRecipe = sva({
	slots: [
		'card',
		'iconWrapper',
		'header',
		'cardContent',
		'cardItem',
		'contentTitle',
	],

	base: {
		card: {
			position: 'relative',
			cursor: 'pointer',
			width: '100%',
			background: 'white',
			borderRadius: 'radius.12',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.20',

			'&:hover .know-more-link': {
				color: 'semantic.text.grey.2',
			},
			'&:hover .icon.default': {
				opacity: 0,
			},
			'&:hover .icon.hover': {
				opacity: 1,
			},
		},

		iconWrapper: {
			position: 'relative',
			width: '0.75rem',
			height: '0.75rem',

			'& .icon': {
				position: 'absolute',
				transition: 'opacity 0.15s ease, transform 0.25s ease',
			},
			'& .hover': {
				opacity: 0,
			},
		},

		header: {
			display: 'flex',
			justifyContent: 'space-between',
			alignItems: 'flex-start',

			'& .block-svg': {
				display: 'inline-block',
			},
		},

		cardContent: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.16',
		},

		cardItem: {
			display: 'flex',
			flexDirection: 'row',

			'& .content-icon': {
				paddingTop: 'space.3',
			},

			'& .content-text': {
				display: 'flex',
				flexDirection: 'column',
				gap: 'space.1',
			},

			'& .content-description': {
				textStyle: 'ui.label.small',
				color: 'semantic.text.grey.3',
			},
		},

		contentTitle: {
			color: 'semantic.text.grey.2',
		},
	},

	variants: {
		isMobile: {
			true: {
				card: {
					padding: 'space.16',
				},
				cardItem: {
					gap: 'space.8',
				},
				contentTitle: {
					textStyle: 'subheading.regular',
				},
			},

			false: {
				card: {
					padding: 'space.20',
				},
				cardItem: {
					gap: 'space.10',
				},
				contentTitle: {
					textStyle: 'ui.label.medium.heavy',
				},
			},
		},
	},

	defaultVariants: {
		isMobile: false,
	},
});
