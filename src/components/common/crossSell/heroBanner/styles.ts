/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';
import { css } from '@headout/pixie/css';

import TYPE_LABELS from 'Static/typography/labels';

export const BannerContainer = styled.div<{
	$marginBottom?: string;
	$paddingTop?: string;
	$useWhiteBackground?: boolean;
}>`
	background: ${props =>
		props.$useWhiteBackground
			? COLORS.BRAND_COLORS.WHITE
			: 'linear-gradient(180deg,rgba(217, 255, 217, 0.7) 3.5%, #ffffff 72.66%)'};

	display: flex;
	flex-direction: column;
	align-items: center;
	position: relative;
	margin-bottom: ${props => props.$marginBottom ?? '20px'};
	padding-top: ${props => props.$paddingTop ?? '36px'};
`;

export const PoweredByHeadout = styled.div`
	position: absolute;
	top: 40px;
	display: flex;
	align-items: center;
	justify-content: center;
	.powered-by {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${COLORS.GRAY.G2};
	}
	.headout-image {
		width: auto;
		height: 9px;
		object-fit: cover;
		margin-left: 3px;
	}
`;

export const SaveBanner = styled.div`
	position: relative;
`;

export const AddAnother = styled.div`
	max-width: 205px;
	margin-top: 6px;

	.text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${COLORS.GRAY.G2};
		text-align: center;
	}
`;

export const ShimmerWrapper = styled.div`
	position: absolute;
	left: 20px;
	right: 20px;
	bottom: 2px;
	overflow: hidden;
`;

export const shimmerAnimation = keyframes`
  0% {
    transform: translateX(-200px) skewX(-20deg);
  }
  50% {
    transform: translateX(230px) skewX(-20deg);
  }
  100% {
    transform: translateX(230px) skewX(-20deg);
  }
`;

export const Shimmer = styled.div`
	animation: ${shimmerAnimation} 6.4s infinite ease-in-out;
	background: rgba(255, 255, 255, 0.11);
	transform: skewX(-20deg);
	width: 20px;
	height: 51px;
	bottom: 0;
	transform-origin: bottom left;
`;

export const elevateExperience = css({
	marginTop: 'space.40',
	marginLeft: 'space.16',
	marginRight: 'space.16',

	'& > .elevate-text': {
		'& > .regular-text': {
			display: 'inline',
			textStyle: 'Semantics/Display/XS',
			color: 'semantic.text.black.translucent',
		},

		'& > .pink-text': {
			display: 'inline',
			textStyle: 'Semantics/Display/XS',
			color: 'semantic.text.candy',
		},
	},
});
