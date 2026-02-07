import { sva } from '@headout/pixie/css';

export const curatedCollectionHeaderRecipe = sva({
	slots: [
		'root',
		'content',
		'textContent',
		'header',
		'subtext',
		'media',
		'details',
		'ranking',
		'rankingText',
		'buttonCards',
		'starRating',
		'starRatingText',
		'readMore',
	],
	base: {
		root: {
			display: 'flex',
			gap: 'space.24',
			justifyContent: 'center',
			background: '[linear-gradient(180deg, #FFFFFF 0%, #F8F8F8 100%)]',
			width: '100%',
			padding: '[token(spacing.space.20) 0]',
		},
		content: {
			maxWidth: '[75rem]',
			minWidth: '[63.5rem]',
			width: '100%',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			gap: 'space.24',
		},
		textContent: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.6',
			maxWidth: '[36.75rem]',
		},
		details: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.4',
		},
		header: {
			textStyle: 'display.medium',
			color: 'semantic.text.grey.1',
		},
		subtext: {
			textStyle: 'para.medium',
			color: 'semantic.text.grey.3',

			'@media (min-width: 768px)': {
				lineClamp: 4,
				WebkitLineClamp: 4,
			},
		},
		media: {
			position: 'relative',
			background: 'semantic.surface.light.grey.3',
			maxHeight: '[263px]',
			aspectRatio: '[2]',
			borderRadius: 'radius.12',
			overflow: 'hidden',
		},
		ranking: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.6',
			width: 'max-content',
		},
		rankingText: {
			textStyle: 'subheading.regular',
			color: 'semantic.text.grey.2',
			borderBottom: '[1px solid token(colors.semantic.text.grey.3)]',
			width: 'fit-content',
		},
		buttonCards: {
			display: 'flex',
			columnGap: 'space.12',
		},
		starRating: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			gap: 'space.4',
		},
		starRatingText: {
			textStyle: 'ui.label.regular.heavy',
			color: 'semantic.surface.dark.candy',
		},
		readMore: {
			'& span': {
				marginBottom: 0,
			},
		},
	},
	variants: {
		isRegularHeader: {
			true: {
				header: {
					textStyle: 'display.regular',
				},
			},
		},
		isCityPage: {
			true: {
				header: {
					textStyle: 'display.medium',
				},
				subtext: {
					textStyle: 'para.large',
				},
			},
		},
		// @TODO: Use media queries for mobile.
		isMobile: {
			true: {
				root: {
					paddingTop: 'space.16',
					paddingBottom: 'space.4',
				},
				content: {
					minWidth: 'auto',
					maxWidth: 'auto',
					overflow: 'hidden',
					gap: 'space.16',
				},
				details: {
					overflow: 'hidden',
					gap: 'space.4',
				},
				textContent: {
					padding: '[0 token(spacing.space.16)]',
				},
				header: {
					textStyle: 'display.small',
				},
				subtext: {
					textStyle: 'para.small',
				},
				ranking: {
					gap: 'space.2',
				},
				rankingText: {
					textStyle: 'subheading.small',
				},
				buttonCards: {
					overflowX: 'scroll',
					whiteSpace: 'nowrap',
					marginTop: 0,
					padding: '[0 token(spacing.space.16)]',
					gap: 'space.12',

					scrollbarWidth: 'none',
					'&::-webkit-scrollbar': {
						display: 'none',
					},
				},
			},
		},
		hasReadMore: {
			true: {
				subtext: {
					lineClamp: 2,
					WebkitLineClamp: 2,
					overflow: 'hidden',
				},
			},
		},
	},
	compoundVariants: [
		{
			isRegularHeader: true,
			isMobile: true,
			css: {
				header: {
					textStyle: 'display.xs',
				},
			},
		},
	],
});
