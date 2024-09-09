/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { SingleTimeSlotContainer } from 'Components/common/DvtPicker/styles';
import { SavedTag } from 'Components/common/priceBlock';
import { PricingSection } from 'Components/common/priceTagSection';

import TYPE_LABELS from 'Static/typography/labels';

export const VariantDetailsCard = styled.div<{
	$selected: boolean;
	$isUnavailable: boolean;
}>`
	width: 9.5rem;
	min-width: 9.5rem;
	border-radius: 0.75rem;

	display: flex;
	flex-direction: column;
	justify-content: space-between;
	align-items: start;

	padding: 0.75rem;
	border-radius: 0.75rem;
	border: 1px solid ${COLORS.GRAY.G6};
	border-bottom: 3px solid ${COLORS.GRAY.G6};
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	.details-section {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		justify-content: start;
		.name {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
			color: ${COLORS.GRAY.G2};
		}

		.next-on {
			margin-top: 0.125rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			color: ${COLORS.TEXT.BEACH};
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

	transition: all 150ms ease-in-out;
	:active {
		transform: scale(0.97);
	}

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
        border-color: ${COLORS.GRAY.G6};
        .details-section {
            .name, .description {
                color: ${COLORS.GRAY.G4};
            }
        }
    `};
`;

export const TimeSelectorWrapper = styled.div`
	margin: 0 1rem 0.5rem;

	.time-header {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${COLORS.GRAY.G2};
		margin-bottom: 0.75rem;
	}

	.selector {
		width: 100%;
		display: flex;
		justify-content: space-between;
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
	padding: 1.5rem 0 1.5rem;
	position: relative;
	overflow: hidden;
	& > * {
		z-index: 1;
	}
	.header {
		margin: 0 1rem 0.75rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${COLORS.GRAY.G2};
	}

	.variants {
		display: flex;
		margin-bottom: 0.25rem;
		gap: 0.75rem;
		width: 100%;

		overflow: scroll;
		& ${VariantDetailsCard}:first-child {
			margin-left: 1rem;
		}
		& ${VariantDetailsCard}:last-child {
			margin-right: 1rem;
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
	}

	.shimmer {
		display: none;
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
		.shimmer {
			display: block;
			width: 7.25rem;
			height: 75rem;

			position: absolute;
			z-index: 0;
			top: 0%;
			left: 0;
			background: linear-gradient(
				285deg,
				rgba(255, 255, 255, 0) 10.95%,
				rgba(128, 0, 255, 0.01) 39.57%,
				rgba(128, 0, 255, 0.03) 55.72%,
				rgba(128, 0, 255, 0.01) 74.3%,
				rgba(255, 255, 255, 0) 90.08%
			);

			@keyframes moveDiagonally {
				0% {
					top: -50%;
					left: -100%;
					transform: rotate(45deg) translate(-50%, -50%);
				}
				100% {
					top: 100%;
					left: 100%;
					transform: rotate(45deg) translate(50%, 50%);
				}
			}
			animation: moveDiagonally 4s ease-in-out infinite;
			animation-delay: 2;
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
