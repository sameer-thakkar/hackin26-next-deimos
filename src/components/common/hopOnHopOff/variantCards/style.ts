/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { SingleTimeSlotContainer } from 'Components/common/DvtPicker/styles';
import { SavedTag } from 'Components/common/priceBlock';
import { PricingSection } from 'Components/common/priceTagSection';
import { CardSliderWrapper } from 'Components/common/scrollableCardList';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const VariantDetailsCard = styled.div<{
	$selected: boolean;
	$isUnavailable: boolean;
	$showHoHoExperimentV2?: boolean;
	$showHopOnHopOffRevampExperiment: boolean;
}>`
	${({ $showHoHoExperimentV2, $showHopOnHopOffRevampExperiment }) =>
		$showHoHoExperimentV2
			? `
		width: 13.935rem;
		min-width: 13.935rem;
		position: relative;
	`
			: `
		width: ${$showHopOnHopOffRevampExperiment ? '15.625rem' : '9.5rem'};
		min-width: ${$showHopOnHopOffRevampExperiment ? '15.625rem' : '9.5rem'};
		position: relative;

	`}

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
		width: 100%;
		justify-content: ${$showHopOnHopOffRevampExperiment =>
			$showHopOnHopOffRevampExperiment ? 'space-between' : 'start'};

		.name {
			${({ $showHoHoExperimentV2, $showHopOnHopOffRevampExperiment }) =>
				$showHoHoExperimentV2 || $showHopOnHopOffRevampExperiment
					? `
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${COLORS.GRAY.G1};
				max-width: 167px;
				`
					: `
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
				color: ${COLORS.GRAY.G2};
			`}
			${({ $showHopOnHopOffRevampExperiment }) =>
				$showHopOnHopOffRevampExperiment &&
				`font-family: ${fonts.HALYARD.TEXT}; letter-spacing: 0`}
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
	.description {
		${({
			$showHoHoExperimentV2,
			$selected,
			$showHopOnHopOffRevampExperiment,
		}) =>
			($showHoHoExperimentV2 || $showHopOnHopOffRevampExperiment) &&
			`
			border-top: 1px solid ${$selected ? COLORS.PURPS_LEVEL[15] : COLORS.GRAY.G6};
			padding: 12px 0 5px;
			margin-top: 12px;
			margin-left: -12px;
			width: calc(100% + 24px);
			padding: 0 12px;
			padding-top: ${$showHopOnHopOffRevampExperiment ? '0.25rem' : 'inherit'};
			ul {
				li {

					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
					color: ${COLORS.GRAY.G3};
					margin-bottom: 6px !important;
					::marker {
						color: ${COLORS.GRAY.G3};
					  }
					  position: relative;
					  a {
							font-size: 12px;
							margin-left: 0.2rem;	
							margin-top: -1.5px;
							line-height: 16px;
					  }
				}
			}
		`}
	}

	${PricingSection} {
		${({ $showHoHoExperimentV2, $showHopOnHopOffRevampExperiment }) =>
			$showHoHoExperimentV2 || $showHopOnHopOffRevampExperiment
				? 'margin-top: 0.5rem;'
				: 'margin-top: 1rem;'}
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
				${({ $showHoHoExperimentV2 }) =>
					$showHoHoExperimentV2
						? `
					${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
					color: ${COLORS.GRAY.G1};
				`
						: `
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
					color: ${COLORS.GRAY.G2};
				`}

				line-height: 1.125rem;

				${({ $showHopOnHopOffRevampExperiment }) =>
					$showHopOnHopOffRevampExperiment &&
					`	${getFontDetailsByLabel(
						TYPE_LABELS.SUBHEADING_LARGE,
					)}; font-family: ${
						fonts.HALYARD.TEXT
					}; letter-spacing: 0; margin-top: 2px;`}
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

	${({ $selected, $showHopOnHopOffRevampExperiment }) =>
		$selected &&
		`
        background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
        border-color: ${
			$showHopOnHopOffRevampExperiment
				? COLORS.PURPS_LEVEL[40]
				: COLORS.BRAND_COLORS.PURPS
		}};
    `};

	${({
		$isUnavailable,
		$showHoHoExperimentV2,
		$showHopOnHopOffRevampExperiment,
	}) =>
		$isUnavailable &&
		`
        
		${
			$showHoHoExperimentV2 || $showHopOnHopOffRevampExperiment
				? `
		.description {
			ul {
				li {
					color: ${COLORS.GRAY.G4};
				}
			}
		}
		`
				: `
			background-color: ${COLORS.GRAY.G8};
		`
		}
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
		margin-top: ${({ $showHopOnHopOffRevampExperiment }) =>
			$showHopOnHopOffRevampExperiment ? '0.5rem' : '1rem'};
	}
`;

export const TimeSelectorWrapper = styled.div<{
	$showHoHoExperimentV2?: boolean;
}>`
	margin: 0 1rem 0.5rem;

	.time-header {
		${({ $showHoHoExperimentV2 }) =>
			$showHoHoExperimentV2
				? getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)
				: getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${COLORS.GRAY.G2};
		margin-bottom: 0.75rem;
	}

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

export const VariantSelectorWrapper = styled.div<{
	$showHoHoExperimentV2?: boolean;
	$showHopOnHopOffRevampExperiment: boolean;
	$showSelectPageDwebExp?: boolean;
}>`
	display: flex;
	flex-direction: column;
	padding: 1.5rem 0 1.5rem;
	position: relative;
	${({ $showSelectPageDwebExp }) =>
		!$showSelectPageDwebExp &&
		`
		overflow: hidden;
	`}
	& > * {
		z-index: 1;
	}
	.header {
		margin: 0 1rem 0.75rem;
		${({ $showHoHoExperimentV2 }) =>
			$showHoHoExperimentV2
				? getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)
				: getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${COLORS.GRAY.G2};
	}

	.error-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		margin-bottom: 1rem;
		margin-top: -0.5rem;
		color: ${COLORS.TEXT.WARNING_RED_1};
	}

	.variants {
		display: ${({ $showHopOnHopOffRevampExperiment }) =>
			$showHopOnHopOffRevampExperiment ? `block` : `flex`};
		margin-bottom: 0.25rem;
		gap: 0.75rem;
		width: 100%;
		position: relative;
		max-width: ${({ $showHopOnHopOffRevampExperiment }) =>
			$showHopOnHopOffRevampExperiment ? `50rem` : `auto`};

		overflow: ${({ $showHopOnHopOffRevampExperiment }) =>
			$showHopOnHopOffRevampExperiment ? `visible` : `scroll`};

		& ${VariantDetailsCard}:first-child {
			margin-left: ${({ $showHopOnHopOffRevampExperiment }) =>
				$showHopOnHopOffRevampExperiment ? '0' : '1rem'};
		}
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
			min-width: ${({
				$showHopOnHopOffRevampExperiment,
				$showHoHoExperimentV2,
			}) =>
				$showHopOnHopOffRevampExperiment
					? '15.625rem'
					: $showHoHoExperimentV2
					? '13.935rem'
					: '9.5rem'};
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

	${({ $showSelectPageDwebExp }) =>
		$showSelectPageDwebExp &&
		`
		.variants {
			margin-bottom: 2rem !important;
		}
	`}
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
