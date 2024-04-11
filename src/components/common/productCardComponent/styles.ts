import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const ProductCard = styled.div<{
	isComparisonTable?: boolean;
	fullWidthCards?: boolean;
	isTopPicks?: boolean;
	verticalGapBetweenCard?: boolean;
	isProductPage?: boolean;
	highlighted?: boolean;
}>`
	position: relative;
	display: flex;
	width: ${({ isComparisonTable, fullWidthCards, isTopPicks }) =>
		fullWidthCards && isTopPicks
			? 'calc(100vw - 3.4rem)'
			: fullWidthCards
			? 'calc(100vw - 4rem)'
			: isComparisonTable
			? '38.4rem'
			: '28.2rem'};
	cursor: pointer;
	outline: none;
	margin: ${props => ((props as any).isProductPage ? '1.15rem' : 0)};

	a {
		color: ${colors.GREY['44']};
	}

	&:active:not(:focus-within) {
		transition: transform 0.35s ease-in-out 0s;
		transform: scale(0.96);
	}
	@media (max-width: 768px) {
		margin: ${props => ((props as any).isProductPage ? '0 1.6rem 0 0' : 0)};
		width: ${({ isComparisonTable, fullWidthCards, isTopPicks }) =>
			fullWidthCards || isTopPicks
				? 'calc(100vw - 4.8rem)'
				: isComparisonTable
				? '38.4rem'
				: '27.2rem'};

		${({ verticalGapBetweenCard }) =>
			verticalGapBetweenCard && `margin-bottom: 3.2rem;`};
	}

	@media (min-width: 768px) {
		top: 0;

		&:hover {
			top: -0.3rem;
			transition: top 0.2s ease-in-out 0s;
		}
	}

	${({ highlighted }) =>
		highlighted &&
		css`
			width: 100% !important;
			padding: 1.2rem;
			background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
			border: 1px solid ${COLORS.PURPS_LEVEL[20]};
			border-radius: 1.2rem;
		`}
`;

export const CardContainer = styled.div<{
	isComparisonTable?: boolean;
	fullWidthCards?: boolean;
}>`
	display: grid;
	grid-row-gap: 0.8rem;
	grid-template-rows: ${({ isComparisonTable }) =>
		isComparisonTable ? `auto` : '17.6rem auto'};
	width: 100%;
	align-content: start;
	position: relative;
	@media (max-width: 768px) {
		grid-template-rows: ${({ fullWidthCards }) =>
			fullWidthCards ? `auto` : '16.8rem auto'};
	}
`;

export const ProductImage = styled.div<{
	$carousel?: boolean;
	isTopPicks?: boolean;
	isComparisonTable?: boolean;
	$isPinnedCard?: boolean;
	$fullWidthCards?: boolean;
}>`
	overflow: hidden;
	isolation: isolate;
	border-radius: ${({ $carousel }) => ($carousel ? '0.8rem' : '0.4rem')};
	${({ isTopPicks }) =>
		isTopPicks &&
		`
		border-top-right-radius: 0.4rem;
		border-top-left-radius: 0.4rem;
		border-bottom-right-radius: 0;
		border-bottom-left-radius: 0;
  	`}

	min-height: ${({ isComparisonTable }) =>
		isComparisonTable ? '24rem' : '17.6rem'};
	width: ${({ isComparisonTable, $fullWidthCards, isTopPicks }) =>
		$fullWidthCards && isTopPicks
			? 'calc(100vw - 3.4rem)'
			: $fullWidthCards
			? 'calc(100vw - 4rem)'
			: isComparisonTable
			? '38.4rem'
			: '28.2rem'};
	position: relative;

	img {
		background: linear-gradient(
			249.08deg,
			#e6e5e5 25.57%,
			rgba(249, 247, 247, 0.55) 97.08%
		);
	}

	@media (max-width: 768px) {
		width: ${({ isComparisonTable, $fullWidthCards, isTopPicks }) =>
			$fullWidthCards || isTopPicks
				? 'calc(100vw - 4.8rem)'
				: isComparisonTable
				? '38.4rem'
				: '27.2rem'};
		min-height: ${({ $isPinnedCard }) =>
			$isPinnedCard ? '20.4rem' : '16.8rem'};
	}
`;

export const ProductContent = styled.div<{
	hasDescriptors?: boolean;
	isTopPicks?: boolean;
}>`
	display: grid;
	grid-gap: 0.4em 0;
	grid-template-columns: 1fr auto;
	grid-template-areas:
		'tour-l2booster tour-rating'
		'tour-name tour-name'
		${({ hasDescriptors }) =>
			hasDescriptors ? `'tour-descriptors tour-descriptors'` : ''}
		'next-available-date next-available-date'
		'tour-price tour-price';
	${({ isTopPicks }) =>
		isTopPicks &&
		`
		padding: 0 1.2rem;
  	`}
`;

export const L2Booster = styled.div`
	grid-area: tour-l2booster;
	align-self: center;

	.l2-booster-label {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		width: 19.5rem;
	}

	svg {
		height: 1.6rem;
		width: 1.6rem;
	}
`;

export const ProductTitle = styled.h3`
	&.product-title {
		grid-area: tour-name;
		color: ${colors.GREY[44]};
		white-space: break-spaces;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		width: 100%;
		display: -webkit-box !important;
		-webkit-box-orient: vertical !important;
		-webkit-line-clamp: 3;
		overflow: hidden;
		// this is added so that overflow hidden does not clips away smallcased g and y from bottom - DIS-2724
		padding-bottom: 1px;
	}
`;

export const ProductRatingContainer = styled.div`
	grid-area: tour-rating;
	justify-self: right;
	display: flex;
	align-items: center;

	span.rating-count {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}

	svg {
		margin: 2px 0.2rem 0 0;
		height: 1.2rem;
		width: 1.2rem;
		fill: ${COLORS.TEXT.HEADOUT_CANDY_1};
	}
`;

export const Ratings = styled.div`
	display: grid;
	grid-template-columns: auto auto;

	.product-rating {
		letter-spacing: 0.05rem;
		text-transform: uppercase;
		display: flex;
		justify-content: center;
		align-items: center;
		color: ${COLORS.TEXT.HEADOUT_CANDY_1};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

export const Reviews = styled.span`
	&.review-count {
		margin-left: 0.2rem;
		text-transform: uppercase;
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

export const PriceContainer = styled.div<{ $isPinnedCard?: boolean }>`
	margin-top: ${({ $isPinnedCard }) => ($isPinnedCard ? '3.2rem' : '0.8rem')};
	grid-area: tour-price;
	color: ${colors.GREY['66']};
`;

export const Descriptors = styled.div`
	grid-area: tour-descriptors;
	display: grid;
	align-items: flex-start;
	grid-row-gap: 0.6rem;
	margin: 0.4rem 0 0.1rem 0;
`;

export const Descriptor = styled.div`
	display: grid;
	grid-template-columns: 1.6rem auto;
	grid-column-gap: 0.4rem;
	align-items: end;

	.descriptor-text {
		color: ${colors.GREY['66']};
		font-size: 1.4rem;
		line-height: 1.6rem;
		font-family: ${fonts.HALYARD.TEXT};
		font-weight: ${fonts.FONT_WEIGHT.LIGHT};
	}

	svg {
		height: 1.6rem;
		width: 1.6rem;
	}
`;

export const StyledYourPickContainer = styled.div`
	position: absolute;
	top: -3px;
	left: 0;
	z-index: 11;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	height: min-content;
	@media (max-width: 768px) {
		top: -5px;
	}
	.your-pick-badge-svg {
		position: absolute;
		@media (max-width: 768px) {
			width: 12.9rem;
			height: 2.6rem;
		}
	}
	.your-pick-text {
		position: relative;
		bottom: 3px;
		z-index: 2;

		display: flex;
		flex-direction: row;
		justify-content: center;
		align-items: flex-end;

		color: ${colors.WHITE};

		text-transform: uppercase;
		font-family: halyard-display, sans-serif;
		font-style: italic;
		font-weight: 600;
		line-height: 20px;
		letter-spacing: 0.6px;
		text-align: center;
		text-shadow: 0px 1px 4px #6600cc;
		font-size: 1.2rem;

		@media (min-width: 768px) {
			text-transform: uppercase;
			font-family: halyard-display, sans-serif;
			font-style: italic;
			font-weight: 600;
			line-height: 20px;
			letter-spacing: 0.6px;
			text-align: center;
			font-size: 1.4rem;
		}
	}
`;
