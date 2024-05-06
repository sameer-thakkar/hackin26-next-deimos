import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SwipeContainer = styled.div`
	width: 9.6rem;
	overflow: hidden;
	flex-shrink: 0;
`;

export const ProductDisplayWrapper = styled.div`
	padding: 1.6rem 1.6rem 1.2rem 1.6rem;
	position: relative;
	overflow: hidden;
`;

export const ProductDescriptionWrapper = styled.div`
	position: relative;
	display: flex;
	gap: 1.2rem;
	.carousel-image {
		width: 9.6rem;
		height: 6.8rem;
		flex-shrink: 0;
		z-index: 2;

		position: relative;
		overflow: hidden;
	}
	h2 {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
		whitespace: nowrap;
		margin-top: 0;
		margin-bottom: 0;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${colors.GREY[44]};
	}
`;

export const RatingsWrapper = styled.div`
	display: flex;
	align-items: center;
	gap: 0.2rem;
	span {
		color: ${colors.CANDY_1};
		text-align: right;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
	.total-ratings {
		text-align: right;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY[88]};
		text-decoration-line: underline;
	}
`;

export const CarouselContainer = styled.div`
	border-radius: 0.6rem;
	overflow: hidden;
	position: relative;
`;

export const PaginatorWrapper = styled.div`
	position: absolute;
	bottom: 0;
	display: flex;
	width: 100%;
	justify-content: center;
	z-index: 2;
	background: linear-gradient(
		180deg,
		rgba(77, 77, 77, 0) 0%,
		rgba(34, 34, 34, 0.955) 100%
	);
`;
