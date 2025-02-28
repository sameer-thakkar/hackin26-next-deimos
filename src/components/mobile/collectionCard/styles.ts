// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
export const CollectionContainerWrapper = styled.div`
	display: flex;
	margin: 0.75rem 0.5rem;
	position: relative;

	&.collection-card {
		font-size: 10px;
		line-height: 0.625rem;
	}
`;

export const CollectionCardContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

export const ImageContainer = styled.div<{ $showNewCollectionCard?: boolean }>`
	width: 9.75rem;
	height: 13rem;
	border-radius: ${({ $showNewCollectionCard }) =>
		$showNewCollectionCard ? '0.5rem' : '0.25rem'};
	position: relative;
	& > img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: ${({ $showNewCollectionCard }) =>
			$showNewCollectionCard ? '0.5rem' : '0.25rem'};
	}
`;

export const CollectionIndex = styled.div`
	position: absolute;
	top: 0.5rem;
	left: 0.5rem;
	width: 1.5rem;
	height: 1.5rem;
	color: ${colors.GREY_DS.G2};
	background: ${colors.GREY_DS.G8};
	border: 1px solid ${colors.GREY_DS.G5};
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};

	span {
		margin-bottom: 1px;
	}
`;

export const CollectionName = styled.div<{
	$marginTop?: string;
}>`
	margin-top: ${({ $marginTop }) => $marginTop ?? '0.5rem'};
	width: 9.75rem;

	.collection-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}
`;

export const CollectionPrice = styled.div`
	margin: 0.25rem 0;

	.collection-price {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

export const StyledCollectionCardRating = styled.span`
	display: flex;
	align-items: center;
	margin-top: 0.5rem;

	.rating-star {
		margin-top: 0.0625rem;
	}

	.average-rating {
		color: ${colors.CANDY_1};
		margin: 0 0.25rem 0 0.125rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	}

	.ratings-count {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;
export const StyledCollectionRankContainer = styled.span`
	position: absolute;
	bottom: -2px;
	left: -4px;
	img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
`;
