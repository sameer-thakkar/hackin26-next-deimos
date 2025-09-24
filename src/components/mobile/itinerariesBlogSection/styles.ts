import { css } from '@headout/pixie/css';

export const itinerariesBlogCardContainerStyles = css({
	display: 'flex',
	gap: 'space.16',
	padding: '0 token(spacing.space.16)',
	overflow: 'auto',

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

export const pageSectionRootOverrideStyles = css.raw({
	'@media (max-width: 768px)': {
		marginTop: '-space.16',
	},
});

export const pageSectionContentOverrideStyles = css.raw({
	'@media (max-width: 768px)': {
		margin: '0px 0px',
	},
});
