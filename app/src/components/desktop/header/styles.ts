import { css, sva } from '@headout/pixie/css';

import { DESKTOP_HEADER_Z_INDEX } from 'Constants/constants';

export const headerRecipe = sva({
	slots: ['wrapper', 'container'],
	base: {
		wrapper: {
			zIndex: DESKTOP_HEADER_Z_INDEX,
			borderBottom: '1px solid',
			borderBottomColor: 'semantic.dividers.dark',
			backgroundColor: 'semantic.surface.light.white',
			position: 'sticky',
			top: '0',
		},
		container: {
			minWidth: '62.5rem',
			maxWidth: '75rem',
			margin: '0 auto',
			justifyContent: 'space-between',
			paddingTop: '1rem',
		},
	},
	variants: {},
});

export const headerFirstRow = css({
	display: 'flex',
	height: '3rem',
	flex: 1,
	alignItems: 'center',
	justifyContent: 'space-between',
	marginBottom: '1rem',
});

export const headerRightWrapper = css({
	display: 'flex',
	alignItems: 'center',
});

export const headerElementSection = sva({
	slots: ['section', 'text', 'icon'],
	base: {
		section: {
			display: 'flex',
			marginLeft: '0.5rem',
			cursor: 'pointer',
			padding: '0.5625rem 0.75rem 0.6875rem',
			position: 'relative',
			alignItems: 'center',
			justifyContent: 'center',
			userSelect: 'none',
			borderRadius: '0.75rem',

			_hover: {
				background: 'semantic.surface.light.grey.2',
			},
		},
		text: {
			marginLeft: '0.25rem',
			backgroundColor: 'transparent',
			textStyle: 'Semantics/UI Label/Regular',
			whiteSpace: 'nowrap',
		},
		icon: {
			width: '1rem',
			height: '1rem',
		},
	},
	variants: {
		noMargin: {
			true: {
				section: {
					marginLeft: '0',
				},
			},
			false: {},
		},
		whiteText: {
			true: {
				section: {
					_hover: {
						background: 'core.black.a20',
					},
				},
				text: {
					color: 'white',
				},
			},
			false: {
				section: {
					_hover: {
						background: 'semantic.surface.light.grey.2',
					},
				},
				text: {
					color: 'semantic.text.grey.2',
				},
			},
		},
		selected: {
			true: {
				section: {
					background: 'semantic.surface.light.grey.2',
				},
			},
			value: {},
		},
	},
	compoundVariants: [
		{
			selected: true,
			whiteText: true,
			css: {
				section: {
					background: 'core.black.a20',
				},
			},
		},
		{
			selected: true,
			whiteText: false,
			css: {
				section: {
					background: 'semantic.surface.light.grey.2',
				},
			},
		},
	],
});

export const dropdownContainer = css({
	display: 'flex',
	position: 'absolute',
	top: '3rem',
	background: 'semantic.surface.light.white',
	borderRadius: '0.25rem',
	padding: '0.75rem 0',
	left: '0',
	width: 'max-content',
	maxHeight: '37.5rem',
	overflowY: 'auto',
	pointerEvents: 'auto',
	scrollbarWidth: 'none',

	'&.currency-language-selector': {
		padding: 'initial',
		boxShadow:
			'0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1)',
		borderRadius: '8px',
		top: '3.75rem',
		transform: 'translateX(min(-72%, -400px))',
		maxHeight: 'initial',
		zIndex: 11,
	},

	'&.fixed-width': {
		width: '9.25rem',
	},

	'&.full-width': {
		width: '100%',
	},

	'&.app-download-section': {
		display: 'flex',
		top: '7rem',
		height: '0',
		border: 'none',
		padding: '0',
		transition: 'height 200ms ease-in-out !important',
		visibility: 'hidden',
	},

	'&.show-app-section': {
		height: '24.125rem',
		borderBottom: '1px solid',
		borderBottomColor: 'semantic.dividers.dark',
		visibility: 'visible',
		overflow: 'hidden',
		zIndex: '10',
	},

	'&.categories-dropdown': {
		top: '7rem',
		height: '0',
		transition: 'height 200ms ease-in-out !important',
	},

	'&.scrollable': {
		'&::-webkit-scrollbar-track': {
			backgroundColor: 'transparent',
		},

		'&::-webkit-scrollbar': {
			width: '0.125rem',
			height: '0.125rem',
		},

		'&::-webkit-scrollbar-thumb': {
			backgroundColor: 'semantic.dividers.dark',
		},
	},

	'&.hidden': {
		display: 'none',
	},

	'&.show-categories-dropdown': {
		height: '31.5625rem',
		zIndex: '10',
	},
});

export const headerSecondRow = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'start',
	height: '3rem',
	transition: 'all 0.3s linear 0s',
	animation: 'overflowAnimation 0.3s 1',
});

export const headerLeftSection = css({
	display: 'flex',
	alignItems: 'center',
});

export const bestSeller = css({
	marginLeft: '1.875rem',
	display: 'flex',
	gap: '1.875rem',
	color: 'semantic.text.grey.3',
});

export const downloadAppDropdownRecipe = sva({
	slots: ['wrapper', 'container', 'text', 'icon'],
	base: {
		wrapper: {
			display: 'flex',
		},
		container: {
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
			padding: '0.75rem 0',
			cursor: 'unset',

			_hover: {
				'& > span': {
					color: 'core.primary.purps',
				},

				'& svg path': {
					stroke: 'core.primary.purps',
				},
			},
		},
		icon: {
			width: '1rem',
			height: '1rem',
			cursor: 'pointer',
		},
		text: {
			color: 'semantic.text.grey.3',
			marginLeft: '0.25rem',
			cursor: 'pointer',
			whiteSpace: 'nowrap',
			overflow: 'hidden',
			textOverflow: 'ellipsis',
			textStyle: 'Semantics/UI Label/Medium',
		},
	},
});

export const logixBoxWrapper = css({
	position: 'relative',
	marginLeft: '0.75rem',
	display: 'flex',
	alignItems: 'center',

	_focusVisible: {
		outline: '0.125rem solid',
		outlineColor: 'core.primary.purps',
		borderRadius: '0.25rem',
	},
});

export const loadingDotsWrapper = css({
	marginLeft: '0.75rem',
});
