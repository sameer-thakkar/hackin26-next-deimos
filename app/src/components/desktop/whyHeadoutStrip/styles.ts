import { css } from '@headout/pixie/css';

export const stripContainer = css({
	display: 'flex',
	flexDirection: 'column',
	padding: '2.5rem 0',
	marginTop: '3.5rem',
	minWidth: '70rem',
	maxWidth: '75rem',
	margin: '3.5rem auto',
	background: 'semantic.surface.light.white',
});

export const title = css({
	textStyle: 'Semantics/Display/Small',
});

export const content = css({
	display: 'flex',
	justifyContent: 'space-between',
	margin: '4rem 0 0',
});

export const whyBlock = css({
	display: 'flex',
	flexDirection: 'column',
	width: '17.625rem',
});

export const blockSvg = css({
	marginBottom: '0.75rem',
});

export const blockTitle = css({
	marginBottom: '0.25rem',
	textStyle: 'Semantics/Heading/Regular',
});

export const blockDescription = css({
	color: 'semantic.text.grey.3',
	display: 'inline-block',
	wordWrap: 'break-word',
	whiteSpace: 'normal',
	textStyle: 'Semantics/Para/Medium',
});

export const trustpilotContainer = css({
	height: '100%',
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	alignSelf: 'flex-start',
	width: '17.625rem',
});
