/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { SingleTimeSlotContainer } from 'Components/common/DvtPicker/styles';
import { SavedTag } from 'Components/common/priceBlock';
import { PricingSection } from 'Components/common/priceTagSection';
import { CardSliderWrapper } from 'Components/common/scrollableCardList';

import TYPE_LABELS from 'Static/typography/labels';

export const VariantDetailsCard = styled.div<{
	$selected: boolean;
	$isUnavailable: boolean;
}>`
	width: 9.5rem;
	min-width: 9.5rem;
	position: relative;

	border-radius: 0.75rem;

	display: grid;
	grid-template-rows: subgrid;
	grid-row-start: span 2;
	align-content: start;

	padding: 0.75rem;
	border-radius: 0.75rem;
	border: 1px solid ${COLORS.GRAY.G6};
	border-bottom: 3px solid ${COLORS.GRAY.G6};
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	.details-section {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		width: 100%;
		justify-content: start;

		.name {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
			color: ${COLORS.GRAY.G2};
		}

		.next-on {
			margin-top: 0.125rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			color: ${COLORS.TEXT.BEACH};
			text-decoration: underline;
		}

		.description {
			margin-top: 0.25rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${COLORS.GRAY.G2};
		}
	}

	${PricingSection} {
		margin-top: 1rem;
		.price {
			.scratch-price {
				.from,
				.original {
					${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
					font-weight: 300;
					color: ${COLORS.GRAY.G3};
				}
			}
			.final {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
				color: ${COLORS.GRAY.G2};

				line-height: 1.125rem;
			}
		}

		.discount-wrapper {
			${SavedTag} {
				padding-top: 0.0625rem;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			}
		}
	}
	@media (min-width: 768px) {
		:hover {
			${({ $isUnavailable }) =>
				!$isUnavailable &&
				`
			cursor: pointer;
			transform: translateY(-2px);
		`}
		}
	}
	:active {
		${({ $isUnavailable }) =>
			!$isUnavailable &&
			`
			transform: scale(0.97);
		`}
	}
	transition: all 150ms ease-in-out;

	${({ $selected }) =>
		$selected &&
		`
        background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
        border-color: ${COLORS.BRAND_COLORS.PURPS};
    `};

	${({ $isUnavailable }) =>
		$isUnavailable &&
		`
		background-color: ${COLORS.GRAY.G8};
		cursor: default;
        border-color: ${COLORS.GRAY.G6};
        .details-section {
            .name, .description {                
				color: ${COLORS.GRAY.G4};
            }
        }

		.radio {
			background-color: ${COLORS.GRAY.G7};
			border-color: #e2e2e2 !important;
		}
    `};

	.radio {
		min-height: 20px;
		min-width: 20px;
		max-height: 20px;
		max-width: 20px;
		border: 1px solid ${COLORS.GRAY.G5};
		&.selected {
			background-color: ${COLORS.BRAND_COLORS.PURPS};
			border: none;
		}
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;

		.inner {
			height: 8px;
			width: 8px;
			background-color: ${COLORS.BRAND_COLORS.WHITE};
			border-radius: 50%;
		}
	}

	.sold-out-label {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		color: ${COLORS.GRAY.G4};
		margin-top: 1rem;
	}
`;

export const TimeSelectorWrapper = styled.div`
	margin: 0 1rem 0.5rem;

	.selector {
		width: 100%;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.25rem 1rem;
		border-radius: 0.75rem;
		border: 1px solid ${COLORS.GRAY.G6};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		color: ${COLORS.GRAY.G2};
		background-color: ${COLORS.BRAND_COLORS.WHITE};

		svg {
			height: 1rem;
			width: 1rem;
		}
	}
`;

export const VariantSelectorWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2rem;
	position: relative;
	& > * {
		z-index: 1;
	}

	.error-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		margin-bottom: 1rem;
		margin-top: -0.5rem;
		color: ${COLORS.TEXT.WARNING_RED_1};
	}

	.variants {
		display: grid;
		grid-auto-flow: column;
		gap: 0.75rem;
		width: 100%;
		position: relative;
		max-width: auto;

		& ${VariantDetailsCard}:last-child {
			margin-right: 1rem;
		}

		& ${CardSliderWrapper} {
			.prev-button {
				right: 2.4rem;
				top: -0.5rem;
				left: unset;
				margin-bottom: 1rem;

				svg {
					height: 1.6875rem;
					width: 1.687rem;
					fill: none;
				}
			}

			.next-button {
				right: 0rem;
				top: -0.5rem;
				margin-bottom: 1rem;
				width: 2.25rem;
				svg {
					height: 1.6875rem;
					width: 1.687rem;
					fill: none;
				}
			}
		}

		.skeleton-card {
			min-width: 9.5rem;
			border-radius: 0.75rem;

			:first-child {
				margin-left: 1rem;
			}
			:last-child {
				margin-right: 1rem;
			}
		}

		scrollbar-width: none;

		&::-webkit-scrollbar {
			display: none;
		}
	}

	${SingleTimeSlotContainer} {
		margin-left: 1rem;
		margin-right: 1rem;
		&.single-variant {
			margin: 0 1rem 0;
		}
	}

	${TimeSelectorWrapper} {
		margin-top: 1.25rem;
		&.single-variant {
			margin-top: 0;
		}
	}
	&.highlighted {
		background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
		padding: 1.5rem 0 0;
		.variants {
			margin-bottom: 0.876rem;
		}

		.time-slot-section {
			background-color: ${COLORS.BRAND_COLORS.WHITE};
			padding-bottom: 1.5rem;
			${SingleTimeSlotContainer} {
				margin-top: 0.625rem;
			}
		}
	}

	.mobile-popup-close-button {
		height: 30px;
		width: 30px;
		display: flex;
		justify-content: center;
		align-items: center;
		background-color: ${COLORS.GRAY.G8};
		border-radius: 0.25rem;
		margin-left: -14px;
		svg {
			height: 1rem;
			width: 1rem;
			path {
				stroke: ${COLORS.GRAY.G2};
			}
		}
	}
`;

export const OperatingHoursCard = styled.div`
	margin: 0 1rem;
	padding: 0.75rem;
	border-radius: 0.75rem;
	background-color: ${COLORS.BACKGROUND.FADED_PALE};
	color: ${COLORS.TEXT.PEACHY_ORANGE_3};

	.text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}

	.hours {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
`;

export const TimeListItemWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
	padding-bottom: 2rem;
`;
