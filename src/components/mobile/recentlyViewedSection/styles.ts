import { css } from '@headout/pixie/css';

export const productListWrapperStyles = css({
	width: '100%',
	overflowX: 'scroll',
	display: 'flex',
	gap: 'space.16',
	paddingStart: 'space.16',
	paddingEnd: 'space.16',
	overflowY: 'hidden',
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

export const pageSectionContentOverrideStyles = css.raw({
	'@media (max-width: 768px)': {
		margin: '0',
	},
});
