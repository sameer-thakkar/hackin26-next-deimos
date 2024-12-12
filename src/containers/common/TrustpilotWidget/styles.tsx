import { css } from '@headout/pixie/css';

export const trustpilotWidgetContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.4',

	'@media only screen and (min-width: 768px)': {
		gap: 0,
	},
});

export const trustpilotWidgetContentStyles = css({
	height: 'var(--trustpilot-widget-height)',
	marginLeft: '[-3px]',

	'@media only screen and (min-width: 768px)': {
		marginTop: '[0.5rem]',
		width: '250px',
	},
});
