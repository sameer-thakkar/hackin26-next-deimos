import { css, cva } from '@headout/pixie/css';

export const pickerItem = cva({
	base: {
		padding: '0.5rem',
		width: '100%',
		maxWidth: '235px',
		overflow: 'hidden',
		borderRadius: '4px',
		textStyle: 'Semantics/UI Label/Regular',
		display: 'flex',
		alignItems: 'center',
		gap: '4px',
		whiteSpace: 'nowrap',
		minHeight: '2rem',

		_hover: {
			backgroundColor: 'core.grey.100',
		},
	},
	variants: {
		isActive: {
			true: {
				color: 'core.primary.purps',
				backgroundColor: 'core.purps.10',
			},
			false: {
				color: 'semantic.text.grey.3',
			},
		},
	},
});

export const symbolBold = css({
	textStyle: 'Semantics/UI Label/Regular (Heavy)',
});

export const gridContainer = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '1.25rem',
});

export const gridRow = css({
	width: '100%',
	height: '100%',
	display: 'flex',
	flexDirection: 'row',
	gap: '4px',
	flexWrap: 'wrap',
});

export const headingContainer = css({
	width: '100%',
	position: 'sticky',
	top: '0rem',
	marginLeft: '8px',
	padding: '0 0 6px 0',
	backgroundColor: 'semantic.surface.light.white',
});

export const currencyHeading = css({
	position: 'relative',
	display: 'inline-flex',
	zIndex: 1,
	paddingRight: '0.5rem',
	backgroundColor: 'semantic.surface.light.white',
	color: 'semantic.text.grey.2',
	textStyle: 'Semantics/UI Label/Large (Heavy)',
});

export const horizontalLine = css({
	display: 'inline-block',
	position: 'absolute',
	top: '0.625rem',
	left: '0',
	right: '0',
	height: '1px',
	backgroundColor: 'semantic.dividers.dark',
	width: '100%',
	margin: '0 auto',
	backgroundImage: '-webkit-linear-gradient(left, #e2e2e2 50%, white 95%)',
});

export const container = css({
	width: '57.75rem',
	maxHeight: '27rem',
	padding: '1.25rem',
	display: 'grid',
	gridTemplateColumns: '140px 1fr',
	backgroundColor: 'semantic.surface.light.white',
});

export const pickerContainer = css({
	position: 'relative',
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'flex-start',
	alignItems: 'stretch',
	height: '100%',
	gap: '4px',
	maxHeight: '100%',
	overflowY: 'auto',

	'&.first-col': {
		paddingRight: '1.5rem',
	},

	'&.first-col::after': {
		content: '""',
		position: 'absolute',
		top: 0,
		bottom: 0,
		right: 0,
		borderRight: '1px solid',
		borderRightColor: 'semantic.dividers.dark',
	},

	'&.second-col': {
		paddingLeft: '1.5rem',
		overflowY: 'scroll',

		'&::-webkit-scrollbar': {
			width: '4px',
		},

		'&::-webkit-scrollbar-track': {
			backgroundColor: 'transparent',
		},

		'&::-webkit-scrollbar-thumb': {
			backgroundColor: 'semantic.dividers.dark',
			borderRadius: '8px',
		},
	},
});

export const heading = css({
	position: 'sticky',
	top: 0,
	padding: '0 0 6px 8px',
	width: '100%',
	backgroundColor: 'semantic.surface.light.white',
	textStyle: 'Semantics/UI Label/Large (Heavy)',
});

export const languagePickerItem = cva({
	base: {
		width: '100%',
		borderRadius: '4px',
		height: '2rem',
		textStyle: 'Semantics/UI Label/Regular',

		_hover: {
			backgroundColor: 'semantic.surface.light.grey.2',
		},
	},
	variants: {
		isActive: {
			true: {
				color: 'core.primary.purps',
				backgroundColor: 'core.purps.10',
			},
			false: {
				color: 'semantic.text.grey.2',
			},
		},
	},
});

export const anchorTag = css({
	padding: '0.5rem',
	display: 'flex',
	flexDirection: 'row',
	justifyItems: 'flex-start',
	gap: '8px',
	alignItems: 'center',
});
