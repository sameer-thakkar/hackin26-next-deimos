import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SwipeContainer = styled.div`
	width: 6rem;
	overflow: hidden;
	flex-shrink: 0;
`;

export const ProductDisplayWrapper = styled.div`
	padding: 1.5rem 1.25rem 0.875rem;
	position: relative;
	overflow: hidden;
`;

export const ProductDescriptionWrapper = styled.div`
	position: relative;
	display: flex;
	gap: 1rem;
	.carousel-image {
		width: 6rem;
		height: 4.25rem;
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
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY[44]};
	}
`;

export const RatingsWrapper = styled.div`
	display: flex;
	padding-top: 0.25rem;
	align-items: center;
	gap: 0.125rem;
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
	border-radius: 0.375rem;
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
`;
