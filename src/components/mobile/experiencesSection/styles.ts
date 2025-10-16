import { css } from '@headout/pixie/css';

export const experiencesSectionProductListStyles = css({
	display: 'flex',
	gap: 'space.16',
	justifyContent: 'start',
	padding: '0 token(spacing.space.16)',
	overflowY: 'hidden',
	overflowX: 'auto',
	scrollbarWidth: 'none',
	'&::-webkit-scrollbar': {
		display: 'none',
	},
	'&::-webkit-scrollbar-track': {
		display: 'none',
	},
	'&::-webkit-scrollbar-thumb': {
		display: 'none',
	},
});

export const experiencesSectionLoaderStyles = css({
	display: 'flex',
	gap: 'space.16',
	justifyContent: 'start',
	padding: '0 token(spacing.space.16)',
	overflowY: 'hidden',
	overflowX: 'auto',
	scrollbarWidth: 'none',
});

export const pageSectionContentOverrideStyles = css.raw({
	'@media (max-width: 768px)': {
		margin: '0',
	},
});

export const viewAllLinkStyles = css({
	alignItems: 'center',
	display: 'flex',
	textDecoration: 'none',
});

export const chevronRightIcon = css({
	marginLeft: '[0.1786rem]',
});
