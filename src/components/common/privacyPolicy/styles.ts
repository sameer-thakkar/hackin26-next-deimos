import { css } from '@headout/pixie/css';

export const pageHeading = css({
	textStyle: 'heading.large',
	marginBottom: 'space.16',
});

export const sectionHeading = css({
	textStyle: 'heading.regular',
	paddingTop: '0.625rem',
	marginBottom: '0.25rem',
});

export const policyItem = css({
	lineHeight: 1.5,
	marginBottom: '0.5625rem',
	textStyle: 'para.medium',

	_before: {
		textStyle: 'para.medium',
	},

	'& b': { fontWeight: 'bold' },

	'@media (max-width: 767px)': {
		textStyle: 'para.regular',

		_before: {
			textStyle: 'para.regular',
		},
	},
});

export const policyList = css({
	listStyleType: 'none',
	counterReset: 'item',

	'@media (min-width: 768px)': {
		marginLeft: '0.625rem',
		paddingLeft: '0.9375rem',
	},

	'& ul': {
		listStyle: 'disc',
		marginTop: '0.375rem',
		'@media (min-width: 768px)': { paddingInlineStart: '2.5rem' },
		'&.unstyled-list': { listStyle: 'none', paddingInlineStart: '0px' },
		'& li': { marginBottom: '0.375rem' },
	},
});

export const policySectionStyles = css({
	display: 'table',
	marginBottom: '0.625rem',
	counterIncrement: 'item',

	'@media (min-width: 768px)': { marginBottom: '1.25rem' },

	'&:before': {
		content: "counters(item, '.') '. '",
		display: 'table-cell',
		paddingRight: '0.125rem',
		textStyle: 'heading.regular',

		'@media (min-width: 768px)': { paddingRight: '0.5625rem' },
	},

	'& > ol': { counterReset: 'item' },

	'& > ol > li': {
		marginBottom: '0.5625rem',
		counterIncrement: 'item',
		display: 'table',
		'&:before': {
			content: "counters(item, '.') '. '",
			display: 'table-cell',
			paddingRight: '0.125rem',
			'@media (min-width: 768px)': { paddingRight: '0.5625rem' },
		},
		'& ol': {
			listStyleType: 'none',
			marginTop: '0.375rem',
			counterReset: 'item 0',
			'@media (min-width: 768px)': { paddingLeft: '0.625rem' },
			'& > li': {
				marginBottom: '0.375rem',
				counterIncrement: 'item',
				display: 'table',
				'&:before': {
					content: "counters(item, '.') '. '",
					display: 'table-cell',
					paddingRight: '0.125rem',
					'@media (min-width: 768px)': { paddingRight: '0.375rem' },
				},
			},
		},
	},
});

export const italicUnderlineStyles = css({
	fontStyle: 'italic',
	textDecoration: 'underline',
	textStyle: 'para.medium',

	'@media (max-width: 767px)': {
		textStyle: 'para.regular',
	},
});

export const tableStyles = css({
	width: '100%',
	borderCollapse: 'collapse',
	marginBottom: '1.25rem',
	border: '1px solid #ddd',
});

export const tableHeaderStyles = css({
	backgroundColor: '#f8f8f8',
	padding: '0.75rem',
	textAlign: 'left',
	fontWeight: 'bold',
	borderBottom: '2px solid #ddd',
	textStyle: 'para.medium',
});

export const tableRowStyles = css({
	'&:nth-of-type(even)': {
		backgroundColor: '#f9f9f9',
	},
});

export const tableCellStyles = css({
	padding: '0.75rem',
	borderBottom: '1px solid #ddd',
	textStyle: 'para.medium',

	'@media (max-width: 768px)': {
		textStyle: 'para.regular',
		padding: '0.5rem',
	},
});
