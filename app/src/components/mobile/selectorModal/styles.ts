import { css, cva } from '@headout/pixie/css';

export const separator = css({
	borderTop: '1px solid',
	borderColor: 'semantic.dividers.dark',
	marginBottom: 'space.16',
	gridColumn: '1 / 3',
});

export const headingContainer = css({
	display: 'grid',
	gridTemplateColumns: '1fr 1rem',
	gridRowGap: '1rem',
	gridColumnGap: '1.5rem',
	alignItems: 'center',
});

export const closeIcon = cva({
	base: {
		gridColumn: '2 / 3',
		gridRow: 1,
	},
	variants: {
		searchable: {
			true: {
				height: '1rem',
				width: '1rem',
				color: 'semantic.text.grey.3',
			},
			false: {},
		},
	},
});

export const modalHeader = css({
	marginBottom: 'space.8',
});

export const clearSearch = css({
	height: '1rem',
	width: '1rem',

	'& svg path': {
		fill: 'semantic.text.grey.2',
	},
});

export const inputStyles = css({
	color: 'semantic.text.grey.2',

	_placeholder: {
		color: 'semantic.text.grey.3',
	},
});

export const headingText = css({
	gridColumn: '1 / 2',
	justifySelf: 'left',
	textStyle: 'Semantics/Heading/Small',
});

export const listContainer = css({
	'&.payment-method-selector': {
		'& .selection-list-item span': {
			textStyle: 'Semantics/UI Label/Medium',
		},
	},

	'&.multiple-selection-list': {
		display: 'flex',
		flexDirection: 'column',
		justifyContent: 'flex-start',
		rowGap: '0.75rem',

		'& li:last-child': {
			borderBottom: '0px !important',
		},
	},

	'& .selection-list-item:last-child': {
		borderBottom: 'none !important',
	},
});

export const notFoundText = css({
	textStyle: 'Semantics/UI Label/Medium',
	color: 'semantic.text.grey.2',
});

export const firstListHeading = css({
	paddingTop: '0.9375rem',
});

export const langLink = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: '0.75rem',
});

export const langItem = cva({
	base: {
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'center',

		'& span': {
			fontWeight: 500,
			marginRight: '0.25rem',
		},
	},
	variants: {
		isActive: {
			true: {
				color: 'core.primary.purps',

				'& span': {
					color: 'core.primary.purps',
				},
			},
			false: {
				color: 'semantic.text.grey.3',

				'& span': {
					color: 'semantic.text.grey.2',
				},
			},
		},
	},
});

export const circle = cva({
	base: {
		display: 'inline-block',
		width: '1.25rem',
		height: '1.25rem',
		borderRadius: '50%',
		border: '1px solid',
		borderColor: 'semantic.border.disabled.2',
		position: 'relative',

		'&:hover': {
			borderColor: 'core.primary.purps',
		},
	},
	variants: {
		selected: {
			true: {
				background: 'core.primary.purps',
				border: 'none',

				_before: {
					content: '""',
					width: '0.5rem',
					height: '0.5rem',
					background: 'semantic.surface.light.white',
					borderRadius: '50%',
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
				},
			},
			false: {},
		},
	},
});

export const listHeading = css({
	display: 'block',
	textStyle: 'Semantics/Heading/Small',
	color: 'semantic.text.grey.2',
});
