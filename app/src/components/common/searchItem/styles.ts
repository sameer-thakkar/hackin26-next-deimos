import { css } from '@headout/pixie/css';

export const searchResultLinks = css({
	display: 'flex',
	flex: 1,
	gap: 'space.12',

	'& img': {
		borderRadius: '0.25rem',
		maxWidth: 'fit-content',
	},

	'@media (min-width: 768px)': {
		margin: '0.25rem 0',
		padding: '0.5rem 1rem',

		'&:focus, &:hover, &.hovered': {
			background: 'semantic.surface.light.grey.2',
		},
	},

	'@media (max-width: 768px)': {
		padding: '0.75rem 1.5rem',
	},
});

export const resultDescription = css({
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'center',
	marginLeft: '0.75rem',
});

export const searchResultName = css({
	color: 'semantic.text.grey.2',
	textStyle: 'Semantics/UI Label/Medium (Heavy)',
	// @ts-ignore
	display: '-webkit-box',
	WebkitLineClamp: 1,
	WebkitBoxOrient: 'vertical',
	overflow: 'hidden',
});

export const searchResultDescription = css({
	marginTop: '0.25rem',
	color: 'core.grey.600',
	textStyle: 'Semantics/UI Label/Small',
});

export const searchResultExperienceCount = css({
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	textStyle: 'Semantics/UI Label/Small',

	'& svg': {
		margin: '0.25rem 0.25rem 0',
	},
});
