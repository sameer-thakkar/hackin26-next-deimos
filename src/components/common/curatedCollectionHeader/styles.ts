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
			gap: 'space.16',
		},
		header: {
			textStyle: 'Semantics/Display/Medium',
			color: 'semantic.text.grey.1',
		},
		subtext: {
			textStyle: 'Semantics/Para/Medium',
			color: 'semantic.text.grey.3',

			'@media (min-width: 768px)': {
				lineClamp: 4,
				WebkitLineClamp: 4,
			},
		},
		media: {
			position: 'relative',
			background: 'semantic.surface.light.grey.3',
			maxWidth: '[486px]',
			aspectRatio: '[1.78]',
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
			textStyle: 'Semantics/Subheading/Regular',
			color: 'semantic.text.grey.2',
			borderBottom:
				'[1px dashed token(colors.semantic.surface.dark.primary.2)]',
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
			textStyle: 'Semantics/UI Label/Regular (Heavy)',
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
					textStyle: 'Semantics/Display/Regular',
				},
			},
		},
		// @TODO: Use media queries for mobile.
		isMobile: {
			true: {
				root: {
					padding: '[token(spacing.space.16) 0]',
				},
				content: {
					minWidth: 'auto',
					maxWidth: 'auto',
					overflow: 'hidden',
					gap: 'space.16',
				},
				details: {
					overflow: 'hidden',
					gap: 'space.16',
				},
				textContent: {
					padding: '[0 token(spacing.space.16)]',
				},
				header: {
					textStyle: 'Semantics/Display/Small',
				},
				subtext: {
					textStyle: 'Semantics/Para/Small',
				},
				ranking: {
					gap: 'space.2',
				},
				rankingText: {
					textStyle: 'Semantics/Subheading/Small',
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
					textStyle: 'Semantics/Display/XS',
				},
			},
		},
	],
});
