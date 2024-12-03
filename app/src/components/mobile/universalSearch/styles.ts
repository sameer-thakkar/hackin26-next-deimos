import { css, cva } from '@headout/pixie/css';

export const universalSearchWrapper = css({
	paddingTop: '1.5rem',
	height: '100%',
});

export const searchBoxWrapper = css({
	display: 'flex',
	margin: '0 1.5rem',
	height: '3rem',
	justifyContent: 'space-between',
	alignItems: 'center',
	transition: 'width 3s linear',
	position: 'relative',
});

export const crossIconContainer = css({
	position: 'absolute',
	right: '1rem',
});

export const closeIcon = css({
	width: '1rem',
	height: '1rem',
});

export const searchInputContainer = cva({
	base: {
		display: 'flex',
		height: '3rem',
		justifyContent: 'flex-start',
		alignItems: 'center',
		padding: '0 1rem',
		border: '1px solid',
		borderColor: 'semantic.dividers.dark',
		borderRadius: '0.5rem',
		background: 'semantic.surface.light.white',
		width: '100%',
		transition: 'width 3s linear',
	},
	variants: {
		focussed: {
			true: {
				borderColor: 'core.grey.700',
			},
			false: {},
		},
	},
});

export const searchInput = css({
	width: 'calc(100vw - 5rem)',
	height: '100%',
	marginLeft: '0.5rem',
	color: 'semantic.text.grey.2',
	backgroundColor: 'semantic.surface.light.white',

	_placeholder: {
		color: 'core.grey.500',
	},
	_focus: {
		outline: 'none',
	},

	'&::-webkit-search-cancel-button': {
		display: 'none',
	},
});

export const searchResultsWrapper = css({
	overflowY: 'auto',
	overscrollBehavior: 'none', // Disables rubber band effect on iOS
	marginTop: 'space.16',
	height: 'calc(100% - 5.5rem)', // 1.5rem for padding-top + 3rem for search box + 1rem for margin-top
});
export const searchResultLinks = css({
	display: 'flex',
	flex: 1,
	padding: '0.625rem 1.5rem',
	fontSize: '10px',
});

export const iconContainer = css({
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	width: '2.625rem',
	height: '2.625rem',
	backgroundColor: 'semantic.surface.light.grey.2',
	borderRadius: '0.25rem',

	'& svg': {
		width: '1rem',
		height: '1rem',
	},
});

export const searchItemContainer = css({
	marginLeft: '0.75rem',
});

export const queryText = css({
	color: 'semantic.text.grey.2',
	textStyle: 'Semantics/UI Label/Medium (Heavy)',
});

export const searchtext = css({
	color: 'core.grey.600',
	marginBottom: 'space.4',
	textStyle: 'Semantics/UI Label/Small',
});

export const backIcon = css({
	width: '1.5rem',
	height: '1.5rem',
	marginLeft: '-0.5rem',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',

	'& svg': {
		width: '1rem',
		height: '1rem',
	},
});
