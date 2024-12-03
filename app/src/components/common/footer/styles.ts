import { css, sva } from '@headout/pixie/css';

export const footerRecipe = sva({
	slots: ['footerWrapper', 'footerBottom', 'footerBottomLinks'],
	base: {
		footerWrapper: {
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'space-between',
			justifyItems: 'flex-start',
			alignItems: 'center',
			borderTop: '1px solid',
		},

		footerBottom: {
			display: 'flex',
			width: '100%',
			padding: '0.9375rem',

			'@media (min-width: 768px)': {
				gridColumn: '1 / span all',
				maxWidth: '78rem',
				justifyContent: 'space-between',
				marginTop: '0rem',
			},

			'@media (max-width: 768px)': {
				gridArea: 'bottom',
				padding: '0 1.5rem 3.75rem',
				flexDirection: 'column-reverse',
				border: 'none',
			},
		},

		footerBottomLinks: {
			display: 'flex',
			'& > a, & > span': {
				textStyle: 'Semantics/UI Label/Small',
			},
			'& > a': {
				_hover: {
					color: 'core.primary.purps',
				},
			},

			'@media (min-width: 768px)': {
				display: 'flex',
				gridAutoFlow: 'row',
				columnGap: '1rem',
				justifyContent: 'space-between',
				flexDirection: 'row-reverse',
			},

			'@media (max-width: 768px)': {
				borderTop: '0.0394rem solid',
				borderColor: 'semantic.dividers.dark',
				paddingTop: '1.25rem',
				marginTop: '1.25rem',
				display: 'flex',
				flexWrap: 'wrap',
			},

			'& dot-1': {
				display: 'none',
			},

			'& a, span': {
				marginRight: '0.625rem',
				marginBottom: '0.625rem',
			},
		},
	},
	variants: {
		background: {
			light: {
				footerWrapper: {
					borderColor: 'core.grey.300',
					background: 'transparent',
				},
				footerBottom: {
					borderTop: '1px solid',
					borderColor: 'semantic.dividers.dark',
				},
				footerBottomLinks: {
					color: 'semantic.text.grey.2',
				},
			},
			dark: {
				footerWrapper: {
					borderColor: 'core.grey.400',
					background: 'semantic.surface.dark.primary.2',
				},
				footerBottom: {
					borderTop: 'none',
				},
				footerBottomLinks: {
					color: 'semantic.surface.light.grey.1',
				},
			},
		},
	},
});

export const footerHeader = css({
	width: '100%',
	position: 'relative',
	textTransform: 'uppercase',
	justifyItems: 'flex-start',

	'& > span': {
		color: 'core.grey.800',
		textStyle: 'Semantics/UI Label/Small (Heavy)',
	},

	'@media (min-width: 768px)': {
		maxWidth: '78rem',
		padding: '4rem 1.5rem 2.5rem',
	},

	'@media (max-width: 768px)': {
		padding: '2.875rem 1.5rem',
	},
});

export const footerBlock = css({
	'& > a': {
		textStyle: 'Semantics/UI Label/Medium',
		color: 'semantic.text.grey.3',
		marginBottom: '0.75rem',
		display: 'block',

		_hover: {
			color: 'core.primary.purps',
		},
	},

	'@media (max-width: 768px)': {
		marginBottom: '2.875rem',
	},
});

export const footerHeading = css({
	position: 'relative',
	marginBottom: '0.625rem',
	textTransform: 'uppercase',
	paddingBottom: '0.1875rem',

	'& > span': {
		textStyle: 'Semantics/Subheading/Small',
		textTransform: 'uppercase',
		color: 'semantic.text.grey.2',
	},
});

export const footerContent = css({
	display: 'grid',
	margin: 'auto',
	gridAutoRows: 'auto',
	width: '100%',
	padding: '0 1.5rem',

	'@media (min-width: 768px)': {
		gridTemplateColumns: 'repeat(4, 1fr)',
		gridTemplateRows: 'auto 2.75rem',
		gridTemplateAreas:
			"'help cities company partner'\n\t\t\t'downloads hide hide payments'",
		columnGap: '5rem',
		maxWidth: '78rem',
		justifyItems: 'flex-start',
	},

	'@media (max-width: 768px)': {
		gridTemplateColumns: 'repeat(2, 1fr)',
		gridTemplateRows: 'auto auto auto auto',
		gridTemplateAreas:
			"'help help'\n\t\t\t'cities company'\n\t\t\t'partner partner'\n\t\t\t'payments payments'",
		columnGap: '1.5625rem',
	},

	'& a': {
		textDecoration: 'none',
		color: 'semantic.text.grey.3',
		transition: 'color 0.2s ease',
		_hover: {
			color: 'core.primary.purps',
		},
	},
});

export const helpSection = css({
	gridArea: 'help',
});

export const citiesSection = css({
	gridArea: 'cities',
});

export const companySection = css({
	gridArea: 'company',
});

export const partnerSection = css({
	gridArea: 'partner',
});

export const downloadSection = css({
	gridArea: 'downloads',
	'@media (min-width: 768px)': {
		transform: 'translateY(-7.125rem)',
		width: '240px',
	},
	'@media (max-width: 768px)': {
		transform: 'translateY(0rem)',
		display: 'none',
	},
});

export const paymentsSection = css({
	gridArea: 'payments',

	'@media (min-width: 768px)': {
		transform: 'translateY(-7.5rem)',
	},

	'@media (max-width: 768px)': {
		transform: 'translateY(0rem)',
	},
});

export const footerListItem = css({
	color: 'semantic.text.grey.3',
	marginBottom: '0.75rem',
	textStyle: 'Semantics/UI Label/Medium',

	'& path.helpIcon-path-fill': {
		fill: 'semantic.text.grey.3',
		stroke: 'transparent',
	},

	'& a': {
		display: 'flex',
		alignItems: 'center',
		gap: '0.3125rem',
	},

	_hover: {
		color: 'core.primary.purps',

		'& path': {
			stroke: 'core.primary.purps',
		},

		'& path.helpIcon-path-fill': {
			fill: 'core.primary.purps',
			stroke: 'transparent',
		},
	},

	'&:last-of-type svg': {
		marginTop: '3px',
	},
});

export const storeLinks = css({
	display: 'flex',
	padding: '8px 16px 8px 8px',
	alignItems: 'center',
	gap: '0.875rem',
	borderRadius: '12px',
	border: '1px solid',
	borderColor: 'semantic.dividers.dark',
	background: 'semantic.surface.light.grey.2',

	'& span:not(.block)': {
		textStyle: 'Semantics/Subheading/Large',
	},
});
