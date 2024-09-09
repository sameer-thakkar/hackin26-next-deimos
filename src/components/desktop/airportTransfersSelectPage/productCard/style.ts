/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { SavedTag } from 'Components/common/priceBlock';

import TYPE_LABELS from 'Static/typography/labels';

export const StyledProductCardContainer = styled.section`
	display: flex;
	border-radius: 0.5rem;

	border: 1px solid ${COLORS.GRAY.G6};

	height: 12.5rem;
`;

export const StyledImageContainer = styled.div`
	width: 14.375rem;

	height: clamp(9.375rem, 100%);
	img {
		border-radius: 1rem 0 0 1rem;
	}

	position: relative;

	z-index: 0;
`;

export const InfoContainer = styled.div`
	padding: 2.5rem 2rem;
	flex: 1;
`;

export const StyledTitleAndRatingWrapper = styled.div`
	display: flex;
	align-items: center;
	margin-bottom: 1rem;

	gap: 0.5rem;
`;

export const StyledTitle = styled.h2`
	grid-column: span 2;

	color: ${COLORS.GRAY.G2};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
`;

export const StyledRatingContainer = styled.div`
	display: flex;
	align-items: center;
	gap: 0.25rem;

	svg {
		width: 0.6875rem;
		height: 0.6875rem;
	}

	svg path {
		fill: ${COLORS.BRAND_COLORS.HEADOUT_CANDY};
		stroke: ${COLORS.BRAND_COLORS.HEADOUT_CANDY};
	}
`;

export const StyledRatingNumber = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
	color: ${COLORS.BRAND_COLORS.HEADOUT_CANDY};
`;

export const StyledReviewsNumber = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	color: ${COLORS.GRAY.G4};
`;

export const DescriptorsContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;
`;

export const Feature = styled.div`
	display: flex;
	align-items: center;

	gap: 0.5rem;

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	color: ${COLORS.GRAY.G3};

	svg {
		width: 1rem;
		height: 1rem;
	}
`;

export const StyledSeparator = styled.div`
	width: 0.0625rem;
	height: 100%;
	background-color: ${COLORS.GRAY.G6};

	grid-row: span 2;
`;

export const DashedSeparator = styled.div`
	height: 9.1875rem;

	margin: auto;

	margin-left: clamp(0.75rem, 1.25rem, 2rem);

	border: 0;
	border-left: 1px dashed ${COLORS.GRAY.G6};

	border-image: repeating-linear-gradient(
		to bottom,
		${COLORS.GRAY.G6},
		${COLORS.GRAY.G6} 4px,
		transparent 4px,
		transparent 10px
	);
	border-image-slice: 1;
	width: 0;
`;

export const PriceAndCTASection = styled.div`
	padding: 1.5rem 2rem;

	display: flex;
	flex-direction: column;
	justify-content: center;

	button {
		:hover {
			~ div {
				background-color: ${COLORS.BRAND_COLORS.HEADOUT_CANDY};
			}
		}
		width: clamp(6.25rem, 13.75rem, 14rem);
	}
`;

export const ScratchPrice = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	color: ${COLORS.GRAY.G4};

	margin-bottom: 0.25rem;

	.scratch-price {
		text-decoration: line-through;
	}
`;

export const PriceWrapper = styled.div`
	display: flex;
	align-items: center;
	gap: 0.5rem;

	margin-bottom: 0.5rem;
`;

export const SavePercentTag = styled(SavedTag)`
	${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_MEDIUM)};
`;

export const StyledCashback = styled.div`
	display: flex;
	align-items: center;
	gap: 0.25rem;

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	color: ${COLORS.TEXT.JOY_MUSTARD_3};

	margin-bottom: 1rem;
`;

export const StyledProductTitle = styled.h1`
	display: flex;
	align-items: center;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	color: ${COLORS.GRAY.G2};

	width: 37.5rem;
`;

export const DrawerContentWrapper = styled.div`
	display: flex;
	flex-direction: column;
`;

export const ProductDrawerHeader = styled.div`
	padding: 2rem 2.5rem;
	box-shadow: 0px 2px 6px 0px rgba(0, 0, 0, 0.08);

	.close {
		position: absolute;
		top: 2rem;
		right: 2.5rem;
		cursor: pointer;
	}

	${StyledRatingContainer} {
		gap: 0.5625rem;
		margin-top: 0.5rem;
	}

	${StyledRatingNumber} {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${COLORS.TEXT.HEADOUT_CANDY_1};
	}

	${StyledReviewsNumber} {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	}

	${PriceAndCTASection} {
		padding: 0;
		flex-direction: row;
		justify-content: space-between;

		margin-top: 1.5rem;
		button {
			width: 50%;
		}
	}

	${ScratchPrice} {
		margin-bottom: 0;
		box-shadow: 0;
	}
`;

export const ProductDrawerContent = styled.div`
	padding: 2rem 2.5rem;

	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};

	overflow-y: auto;

	max-height: 78vh;
`;
