import { css, cva } from '@headout/pixie/css';

export const universalSearchStrip = cva({
	base: {
		position: 'relative',
		zIndex: 10,
		margin: '0 0 0.5rem',
		display: 'flex',
	},
	variants: {
		leftLayout: {
			true: {
				top: '0',
				justifyContent: 'flex-start',
			},
			false: {
				top: '0.25rem',
				justifyContent: 'center',
			},
		},
	},
});

export const universalSearchWrapper = cva({
	base: {
		padding: 0,
		overflow: 'hidden',
		position: 'relative',
		display: 'flex',
		alignItems: 'center',
		width: '25.5rem',
		borderRadius: '0.5rem',
		border: '1px solid',
		borderColor: 'semantic.dividers.dark',
		background: 'semantic.surface.light.grey.2',
	},
	variants: {
		leftLayout: {
			true: {
				background: 'semantic.surface.light.white',
				height: '4rem',
				filter: 'drop-shadow(0px -1px 2px rgba(0, 0, 0, 0.08)) drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.12))',
			},
			false: {
				height: '3rem',
			},
		},
		searchFocussed: {
			true: {
				boxShadow:
					'0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1)',
				width: '31.75rem',
				transition: 'width 0.2s ease-in-out',
				zIndex: 1001,
				borderColor: 'core.primary.white',
				background: 'semantic.surface.light.white',
			},
			false: {},
		},
	},
});

export const searchHelperIcon = cva({
	base: {
		width: '1.25rem',
		height: '1.25rem',
		position: 'absolute',
		right: '1rem',
		cursor: 'pointer',
	},
	variants: {
		leftLayout: {
			true: {
				width: '1.5rem',
				height: '1.5rem',
				right: '1.25rem',
			},
			false: {},
		},
	},
});

export const searchInput = cva({
	base: {
		width: '100%',
		height: '100%',
		background: 'inherit',
		color: 'semantic.text.grey.2',
		textStyle: 'Semantics/UI Label/Medium',

		_placeholder: {
			color: 'core.grey.600',
		},

		_focus: {
			outline: 'none',
		},

		'&::-webkit-search-cancel-button': {
			display: 'none',
		},
	},
	variants: {
		leftLayout: {
			true: {
				padding: '0 1.25rem 0 1rem',
			},
			false: {
				padding: '0 1rem 0',
			},
		},
	},
});

export const universalSearchDropdown = cva({
	base: {
		position: 'absolute',
		top: 0,
		width: '31.75rem',
		borderRadius: '0.5rem',
		background: 'semantic.surface.light.white',
		padding: '1rem 0 1rem 0',
		filter: 'drop-shadow(0px 0px 1px rgba(0, 0, 0, 0.1)) drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.1))',
	},
	variants: {
		searchFocussed: {
			true: {
				zIndex: 1000,
			},
			false: {
				zIndex: 99,
			},
		},
		leftLayout: {
			true: {
				animation: 'searchFadeInAnimation 0.4s ease-in-out forwards',
			},
			false: {
				animation:
					'headerSearchFadeInAnimation 0.4s ease-in-out forwards',
			},
		},
	},
});

export const searchResultLinks = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	padding: '0.375rem 1rem',

	'&:hover, &.hovered': {
		background: 'semantic.surface.light.grey.2',
	},
});

export const searchItemContainer = css({
	display: 'flex',
});

export const searchText = css({
	textStyle: 'Semantics/UI Label/Medium',
	color: 'core.grey.600',
});

export const queryText = css({
	wordBreak: 'break-all',
	// @ts-ignore
	display: '-webkit-box',
	WebkitLineClamp: 1,
	WebkitBoxOrient: 'vertical',
	overflow: 'hidden',
	marginLeft: '0.25rem',
	color: 'semantic.text.grey.2',
	textStyle: 'Semantics/UI Label/Medium (Heavy)',
});

export const modalOverlay = css({
	position: 'fixed',
	top: 0,
	left: 0,
	right: 0,
	bottom: 0,
	background: 'rgba(0, 0, 0, 0.4)',
	width: '100%',
	height: '100vh',
	zIndex: 999,
});
