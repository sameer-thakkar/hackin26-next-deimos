import { css } from '@headout/pixie/css';

export const resultSection = css({
	display: 'flex',
	flexDirection: 'column',
});

export const resultItem = css({
	display: 'flex',
	flexDirection: 'column',
});

export const resultSectionHeading = css({
	color: 'semantic.text.grey.3',
	margin: '0.5rem 1.5rem 0.25rem',
	textStyle: 'Semantics/Subheading/Small',

	'@media (min-width: 768px)': {
		margin: '0 1rem 0.25rem',
	},
});
