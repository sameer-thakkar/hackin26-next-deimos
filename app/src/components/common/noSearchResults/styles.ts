import { css } from '@headout/pixie/css';

export const container = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flexDirection: 'column',
	marginBottom: '0.5rem',
	color: 'semantic.text.grey.2',

	'@media (max-width: 768px)': {
		margin: '1.5rem 1.5rem 0',
	},
});

export const dinoLottie = css({
	width: '12.5rem',
	height: '12.5rem',

	'@media (max-width: 768px)': {
		width: '18.75rem',
		height: '18.75rem',
	},
});

export const noResultsHeading = css({
	margin: '0.5rem 0 0.25rem',
	textStyle: 'Semantics/Heading/Small',

	'@media (max-width: 768px)': {
		margin: '0.75rem 0 0.5rem',
	},
});

export const noResultsSubtext = css({
	color: 'core.grey.600',
	textStyle: 'Semantics/Para/Regular',

	'@media (max-width: 768px)': {
		textAlign: 'center',
	},
});
