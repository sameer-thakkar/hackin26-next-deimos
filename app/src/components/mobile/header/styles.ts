import { css, cva } from '@headout/pixie/css';

import { PAGE_TYPE } from 'Constants/constants';

const transparentBgGradient = `linear-gradient(180deg,rgb(0 0 0 / 60%) -28.88%,rgba(0,0,0,0) 100%);`;

export const headerRecipe = cva({
	base: {
		position: 'sticky',
		top: '0',
		width: '100%',
		height: '3.5rem',
		paddingY: 0,
		outlineStyle: 'solid',
		transition: 'outline-width 0.1s cubic-bezier(0.7, 0, 0.3, 1)',
	},
	variants: {
		transparentBg: {
			true: {
				background: transparentBgGradient,
				outlineColor: 'transparent',
				outlineWidth: '0',
				boxShadow: 'none',
			},
			false: {
				backgroundColor: 'semantic.surface.light.white',
				outlineColor: '#ebebeb',
				outlineWidth: '1px',
			},
		},
		pageType: {
			[PAGE_TYPE.SEARCH_LIST]: {
				zIndex: '100',
			},
			[PAGE_TYPE.MANAGE_BOOKING]: {
				zIndex: '100',
			},
			[PAGE_TYPE.COLLECTION]: {
				paddingX: 1,
			},
			default: {
				zIndex: '100001',
				paddingX: '1.5rem',
			},
		},
		atTop: {
			true: {
				outlineColor: 'transparent',
				outlineWidth: '0',
			},
			false: {
				outlineColor: '#ebebeb',
				outlineWidth: '1px',
			},
		},
	},
});

export const headerFirstHalf = css({
	height: '3.5rem',
	display: 'flex',
	width: '50%',
	justifyContent: 'flex-start',
	alignItems: 'center',

	'& .logo-wrapper': {
		display: 'flex',
		cursor: 'pointer',
		fontSize: '0.625rem',

		'& .main-logo-wrapper': {
			display: 'flex',
			alignItems: 'center',
			height: ['3.5rem', '1.125rem'],
			width: '7.0313rem',

			'& img': {
				'&.whitewash': {
					filter: 'brightness(0) invert(1)',
				},
			},
		},
	},
});

export const headerSecondHalf = css({
	height: '3.5rem',
	display: 'flex',
	width: '50%',
	alignItems: 'center',
	justifyContent: 'flex-end',
});

export const headerRow = css({
	display: 'flex',
	justifyContent: 'space-between',
});

export const headerElementSection = cva({
	base: {
		display: 'flex',
		marginLeft: '0.5rem',
		position: 'relative',
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: 'rgba(255, 255, 255, 0)',
		backgroundImage: 'none',
		padding: 0,

		'& .modal-content': {
			overflowY: 'auto',
			height: '100%',
			width: '100%',
		},

		'& .core-modal-content': {
			height: '100%',
			width: '100%',
		},

		'& .selection-text': {
			textStyle: 'Semantics/UI Label/Regular',
			color: 'semantic.text.grey.2',
		},
	},
	variants: {
		whiteText: {
			true: {
				'& svg': {
					stroke: 'white !important',
				},
			},
			false: {},
		},
		searchIcon: {
			true: {
				width: '2rem',
				height: '100%',
				marginRight: '0.25rem',

				'& svg': {
					width: '1rem',
					height: '1rem',
				},
			},
			false: {},
		},
	},
});

export const descriptionIcon = css({
	width: '0.75rem',
	height: '0.75rem',
	marginTop: '0.0625rem',
});

export const elementText = cva({
	base: {
		textStyle: 'Semantics/UI Label/Regular',
		marginLeft: '0.25rem',
	},
	variants: {
		whiteText: {
			true: {
				color: 'semantic.text.white',
			},
			false: {
				color: 'semantic.text.grey.2',
			},
		},
		isCurrencyLocalSymbol: {
			true: { marginRight: '-0.125rem' },
			false: {},
		},
		noMargin: {
			true: {
				marginLeft: 0,
			},
			false: {},
		},
	},
});
