// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { shimmerStyle } from 'Containers/mobile/cityPageProductFeed/styles';

import { StyledPriceBlock } from 'Components/common/priceBlock';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const CardContainer = styled.div`
	display: flex;
	align-items: stretch;
	margin: 1.5rem 1rem;
	height: 120px;
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
	&:active,
	&:focus {
		transform: scale(0.98);
	}
	img {
		border-radius: 8px;
		width: 164px;
		height: 120px;
		max-width: 164px;
		max-height: 120px;
		min-width: 164px;
		min-height: 120px;
		object-fit: cover;
	}
`;

export const Content = styled.div`
	margin-inline-start: 1rem;

	display: flex;
	flex-direction: column;
	align-items: start;
	justify-content: space-between;
	.ratings-title-container {
		display: flex;
		flex-direction: column;
		align-items: start;
	}
`;

export const Ratings = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	align-items: center;
	.product-rating {
		letter-spacing: 0.0313rem;
		text-transform: lowercase;
		display: flex;
		justify-content: center;
		align-items: center;
		color: ${colors.BRAND_COLORS.HEADOUT_CANDY};
		column-gap: 2px;
		.rating-count {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			text-transform: uppercase;
		}
	}
	.review-count {
		color: ${colors.BRAND_COLORS.HEADOUT_CANDY} !important;
	}
`;
export const Reviews = styled.span`
	&.review-count {
		margin-left: 0.125rem;
		text-transform: uppercase;
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

export const Title = styled.h3`
	color: ${colors.GREY_DS.G2};
	margin-block-start: 2px;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	white-space: break-spaces;
	display: -webkit-box !important;
	-webkit-box-orient: vertical !important;
	-webkit-line-clamp: 3;
	overflow: hidden;
`;

export const PriceContainer = styled.div`
	display: flex;
	align-items: center;
	${StyledPriceBlock} {
		grid-row-gap: 0.125rem;
		grid-column-gap: 0.125rem;
	}
	.tour-scratch-price,
	.tour-scratch-price > span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	}
	.tour-price {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

export const StyledSkeletonProductCardContainer = styled.div`
	height: 120px;
	padding: 0 1rem;
	display: flex;
	flex-direction: row;
	gap: 1rem;
	width: 100%;
`;

export const StyledSkeletonContentContainer = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	gap: 0.5rem;
	width: 100%;
	.gap-2 * {
		margin-bottom: 2px;
	}
`;

export const StyledSkeletonProductCardImage = styled.div`
	width: 164px;
	height: 120px;
	flex-shrink: 0;
	border-radius: 8px;

	${shimmerStyle}
`;
export const StyledSkeletonProductCardRating = styled.div`
	width: 69px;
	height: 16px;
	border-radius: 4px;

	${shimmerStyle}
`;
export const StyledSkeletonProductCardTitle = styled.div`
	width: 100%;
	height: 16px;
	border-radius: 4px;

	${shimmerStyle}
`;
export const StyledSkeletonProductCardPrice = styled.div<{
	width: number;
	height: number;
}>`
	width: ${props => props.width}px;
	height: ${props => props.height}px;
	border-radius: 4px;

	${shimmerStyle}
`;
