import { css } from '@headout/pixie/css';

export const pageSectionContentStyles = css.raw({
	'@media (max-width: 768px)': {
		margin: 0,
	},
});

export const viewAllLinkStyles = css({
	alignItems: 'center',
	display: 'flex',
	textDecoration: 'none',
	marginRight: 'space.8',
});

export const chevronRightIcon = css({
	marginLeft: '[0.1786rem]',
});
