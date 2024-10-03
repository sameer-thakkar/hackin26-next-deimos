/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { PriceWrapper } from 'Components/desktop/airportTransfersSelectPage/productCard/style';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const PricingSection = styled.div`
	display: grid;
	grid-auto-flow: column;
	grid-template-columns: max-content minmax(40%, 10.625rem);
	grid-template-rows: repeat(2, max-content);
	justify-content: space-between;

	.scratch-price {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)}
		color: ${COLORS.GRAY.G4};

		.scratch-price-amount {
			text-decoration: line-through;
		}
	}

	.price {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		color: ${COLORS.GRAY.G3};
	}

	${PriceWrapper} {
		margin-bottom: 0;
	}
`;

export const StyledProductCardContainer = styled.div`
	display: flex;
	flex-direction: column;

	border-radius: 0.625rem;
	border: 1px solid ${COLORS.GRAY.G6};

	.slideup-popup-content-wrapper {
		padding-bottom: 0.625rem;

		overflow: hidden;

		.slideup-popup-slide-body {
			height: 90%;
			overflow-y: auto;
		}

		.popup-header {
			margin-bottom: 0;
			padding-bottom: 0.5rem;
		}

		${PricingSection} {
			display: flex;
			position: absolute;
			bottom: 0;
			left: 0;
			right: 0;
			padding: 0.875rem 1.5rem;

			background: ${COLORS.BRAND_COLORS.WHITE};
			box-shadow: 0px -2px 6px 0px rgba(0, 0, 0, 0.08);

			grid-template-columns: 1fr 1.2fr;
			align-items: center;

			.button {
				width: 9.6875rem;
				grid-row: span 2;
				margin-left: auto;
				div {
					font-size: 0.875rem !important;
					letter-spacing: 0.0125rem !important;
				}

				:hover {
					box-shadow: 0px 8px 15px 0px rgba(128, 0, 255, 0.3);
				}
			}
		}

		.separator {
			height: 0.0625rem;
			background-color: ${COLORS.GRAY.G6};
			margin: 0.75rem -1.5rem 0 -1.5rem;
		}
	}
`;

export const StyledImageContainer = styled.div`
	position: relative;
	width: 100%;

	margin-bottom: 1rem;

	aspect-ratio: 1.84;

	img {
		object-fit: cover;
		border-radius: 0.625rem 0.625rem 0 0;
	}
`;

export const StyledContentContainer = styled.div`
	padding: 0 1rem 1rem 1rem;

	.button {
		margin-top: 1rem;
		width: 100%;
	}
`;

export const StyledSeparator = styled.div`
	width: 100%;
	height: 0;
	margin: 1rem 0;

	border: 0;
	border-bottom: 1px dashed ${COLORS.GRAY.G6};

	border-image: repeating-linear-gradient(
		to right,
		${COLORS.GRAY.G6},
		${COLORS.GRAY.G6} 6px,
		transparent 6px,
		transparent 10px
	);
	border-image-slice: 1;
`;

export const StyledTitleAndRating = styled.div`
	display: flex;

	width: 100%;

	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		flex: 1;

		display: flex;
		align-items: center;

		svg {
			margin-left: 0.5rem;
			path {
				stroke: ${COLORS.GRAY.G4A};
			}
		}
	}
`;

export const StyledRatingSection = styled.div`
	display: flex;
	align-items: center;
	font-family: 'halyard-text';

	svg path {
		fill: ${COLORS.BRAND_COLORS.HEADOUT_CANDY};
	}

	.rating-number {
		color: ${COLORS.BRAND_COLORS.HEADOUT_CANDY};
		font-size: 0.875rem;

		font-weight: 500;

		margin-right: 0.125rem;
	}

	.reviews-count {
		margin-left: 0.25rem;
		color: ${COLORS.GRAY.G4};
		font-size: 0.75rem;
		font-style: normal;
		font-weight: 300;
	}
`;

export const PAXInfo = styled.div`
	margin-top: 0.375rem;

	display: flex;

	gap: 0.25rem;

	div {
		text-align: left;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}

		color: ${COLORS.GRAY.G3};
	}
`;

export const StyledFeatures = styled.div`
	margin-top: 1rem;
	display: grid;
	grid-template-columns: repeat(2, max-content);
	grid-template-rows: repeat(2, auto);

	justify-content: space-between;

	gap: 0.5rem;

	svg {
		width: 1rem;
	}

	.feature {
		display: flex;
		gap: 0.5rem;
		align-items: center;

		svg:not(.snowflake) path {
			stroke: ${COLORS.GRAY.G3};
		}

		.snowflake path {
			fill: ${COLORS.GRAY.G3};
		}

		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
			color: ${COLORS.GRAY.G3};
			font-size: 0.75rem;
		}

		@media (max-width: 372px) {
			span {
				font-size: 0.6875rem;
			}
		}
	}
`;

export const StyledCashback = styled.div`
	position: relative;
	width: 100%;
	background: linear-gradient(270deg, #ffcc002b, transparent);
	border-radius: 10px;
	z-index: 2;

	:before {
		content: '';
		position: absolute;
		inset: 1px;
		z-index: 2;
		background: linear-gradient(to left, #fff9de, transparent);
		border-radius: 10px;
		opacity: 0.7;
		z-index: -2;
	}

	padding: 0.75rem;

	grid-row: span 2;
	font-family: ${fonts.HALYARD.TEXT};
	color: ${COLORS.TEXT.JOY_MUSTARD_3};

	display: flex;
	align-items: center;
	justify-content: end;

	gap: 0.2188rem;

	svg {
		width: 1.3125rem;
		height: 1.3125rem;
	}

	.top-text {
		display: block;
		font-size: 0.7889rem;
		font-weight: 600;
		line-height: 0.6311rem; /* 80% */
	}

	.bottom-text {
		font-size: 0.5259rem;
		font-weight: 500;
		line-height: 0.6311rem;
	}
`;
