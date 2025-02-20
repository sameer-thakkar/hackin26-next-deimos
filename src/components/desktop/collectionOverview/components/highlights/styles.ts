import { sva } from '@headout/pixie/css';

export const highlightsRecipe = sva({
	slots: ['container', 'header', 'highlights'],
	base: {
		header: {
			display: 'flex',
			justifyContent: 'space-between',
			alignItems: 'center',
			padding: '[0 0 token(spacing.space.12) token(spacing.space.24)]',
		},
		highlights: {
			display: 'flex',
			gap: 'space.24',
		},
	},
});

export const highlightCardRecipe = sva({
	slots: ['container', 'title'],
	base: {
		container: {
			backgroundColor: 'semantic.surface.light.grey.3',
			height: '[20rem]',
			width: '[13.6875rem]',
			borderRadius: 'radius.8',
			marginLeft: 'space.24',
			overflow: 'hidden',
			position: 'relative',
			aspectRatio: '[0.684375]',
		},
		title: {
			textStyle: 'Semantics/Heading/Regular',
			color: 'semantic.text.white',
			position: 'absolute',
			width: '100%',
			padding:
				'[token(spacing.space.64) token(spacing.space.12) token(spacing.space.12) token(spacing.space.20)]',
			bottom: 0,
			zIndex: 1,
			background:
				'[linear-gradient(180deg, rgba(21, 1, 42, 0) 0%, #15012A 100%)]',
			borderBottomLeftRadius: 'radius.8',
			borderBottomRightRadius: 'radius.8',
		},
	},
});
