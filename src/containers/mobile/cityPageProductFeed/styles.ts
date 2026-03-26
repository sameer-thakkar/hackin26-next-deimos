// eslint-disable-next-line no-restricted-imports
import { css as styledCss, keyframes } from 'styled-components';

import { css } from '@headout/pixie/css';

const skeletonShine = keyframes`
		0% {
			background-position: -468px 0;
		}
		100% {
			background-position: 468px 0;
		}
`;
export const shimmerStyle = styledCss`
	animation: ${skeletonShine} 1.8s linear infinite forwards;
	background: #f9f7f7;
	background: linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%);
	background-size: 1000px 640px;
`;

export const filterContainerStyles = css({
	position: 'sticky',
	top: '[3.5rem]',
	zIndex: [99], //header and footer is 100
	paddingLeft: 'space.16',
	paddingRight: 'space.16',
	paddingBottom: 'space.12',
	paddingTop: 'space.12',
	marginBottom: 'space.8',
	backgroundColor: 'semantic.surface.light.white',
	overflowX: 'auto',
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

export const reviewSectionOverrideStyles = {
	mWebCarousel: css.raw({
		paddingBottom: 'space.12',
		paddingLeft: 'space.16',
		gap: 'space.16',
		_after: {
			content: '""',
			flexShrink: 0,
			width: 'space.16',
		},
	}),
};

export const pageSectionOverrideStyles = {
	root: css.raw({
		gap: '0px',
		'@media (max-width: 768px)': {
			gap: '0px',
		},
	}),
	content: css.raw({
		margin: '0px 0px',
		'@media (max-width: 768px)': {
			margin: '0px 0px',
		},
	}),
};

export const contentsStyles = css.raw({
	maxHeight: '[21.125rem]',
});

export const headingStyles = css.raw({
	textStyle: 'heading.regular',
	alignItems: 'center',
	color: 'semantic.text.grey.2',
});

export const crossStyles = css.raw({
	top: 'space.16',
});

export const containerStyles = css.raw({
	gap: 'space.8',
});
