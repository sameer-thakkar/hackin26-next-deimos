// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledBannerContainer = styled.div`
	height: 190px;
	position: relative;
	margin-top: -3.5rem;
	.banner-img-container {
		height: 100%;
		width: 100%;
		position: relative;
		overflow: hidden;
		z-index: 0;
		background-color: #00000099;
		img {
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
		&:before {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			height: 100%;
			width: 100%;
			background-color: #00000099;
		}
	}
	.banner-content-container {
		position: absolute;
		bottom: 46px;
		margin: 0 1rem;
		z-index: 1;
		color: ${colors.WHITE};
		max-width: 283px;
	}
	.banner-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		color: ${colors.WHITE};
		margin-bottom: 6px;
	}
	.banner-subtext {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		color: #ffffffe5;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}
`;
