import { css, sva } from '@headout/pixie/css';

export const allCategoriesRecipe = sva({
	slots: ['container', 'icon', 'text'],
	base: {
		container: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.8',
			color: 'semantic.text.grey.3',

			_hover: {
				color: 'core.primary.purps',
			},
		},
		icon: {
			width: '1rem',
			height: '1rem',
		},
		text: {
			textStyle: 'Semantics/UI Label/Medium',
		},
	},
});

export const categoriesDropdownWrapper = css({
	width: '100vw',
	borderBottom: '1px solid',
	borderBottomColor: 'semantic.dividers.dark',
});

export const categoriesDropdownContainer = css({
	width: '100%',
	maxWidth: '75rem',
	minWidth: '62.5rem',
	margin: '2rem auto 2rem auto',
	display: 'flex',
});

export const categoryNamesContainer = css({
	width: '17.5rem',
	height: '27.0625rem',
	display: 'flex',
	flexDirection: 'column',
	overflowY: 'scroll',

	'&::-webkit-scrollbar-track': {
		backgroundColor: 'semantic.surface.light.grey.3',
	},

	'&::-webkit-scrollbar': { width: '0.0625rem', height: '0.0625rem' },

	'&::-webkit-scrollbar-thumb': {
		backgroundColor: 'core.grey.600',
	},
});

export const categoryList = css({
	display: 'flex',
	flexDirection: 'column',
});

export const categoryContainer = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	marginBottom: '1.5rem',

	'&.category-link': {
		fontSize: '10px',
		lineHeight: '0.625rem',

		'&:last-child': {
			marginBottom: '0',
		},

		'& svg': {
			'& path': {
				stroke: 'semantic.text.grey.2 !important',
			},
		},
	},

	'&:hover ,&.selected': {
		'& .category-name, & .subCategory-name': {
			cursor: 'pointer',
			color: 'core.primary.purps',
		},

		'& svg': {
			'& path': {
				stroke: 'core.primary.purps !important',
			},
		},
	},

	'&.subcategory-section': {
		marginBottom: '1rem',
		marginRight: '1.5rem',
		width: '17.625rem',
		fontSize: '10px',
		lineHeight: '0.625rem',

		_hover: {
			'& .subCategory-name': {
				color: 'core.primary.purps',
			},
		},
	},

	'& .category-name': {
		textStyle: 'Semantics/Subheading/Large',
		color: 'semantic.text.grey.3',
	},

	'& .subCategory-name': {
		textStyle: 'Semantics/UI Label/Medium',
		color: 'semantic.text.grey.3',
	},

	'& svg': {
		width: '1rem',
		height: '1rem',
		marginRight: '1.5rem',
	},
});

export const subCategoriesContainer = css({
	display: 'flex',
	flexDirection: 'column',
	height: '26rem',
	width: '57.5rem',
	flexWrap: 'wrap',
	marginLeft: '1.5rem',
});

export const collectionCardWrapper = css({
	display: 'flex',
	width: '17.625rem',
	height: '3rem',
	marginRight: '1.5rem',
	marginBottom: '2rem',
	fontSize: '10px',
	lineHeight: '0.625rem',

	_hover: {
		cursor: 'pointer',
	},

	'& img': {
		borderRadius: '0.25rem',
		maxWidth: 'fit-content',
	},
});

export const collectionContentInfo = css({
	marginLeft: '0.75rem',
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'center',
});

export const collectionName = css({
	textStyle: 'Semantics/UI Label/Large (Heavy)',
	color: 'semantic.text.grey.2',
	textAlign: 'justify',
});

export const collectionPrice = css({
	marginTop: '0.1786rem',
	textStyle: 'Semantics/UI Label/Regular',
	color: 'semantic.text.grey.3',
	textAlign: 'justify',
});

export const chevronStyles = css({
	cursor: 'pointer',
});
