/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { PricingSection } from 'Components/common/priceTagSection';

import TYPE_LABELS from 'Static/typography/labels';

import { SavedTag } from '../priceBlock';

export const DvtPickerWrapper = styled.div`
	width: 24.0625rem;
	border: 1px solid #e9e9e9;
	box-shadow: 0px 4px 12px 0px #0000001a;
	border-radius: 0.625rem;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
`;

export const Body = styled.div`
	padding: 1rem 1.5rem 1.5rem;

	.select-tour-header {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${COLORS.GRAY.G2};
		margin-bottom: 0.75rem;
		&.space-top {
			margin-top: 1.25rem;
		}
	}

	.proceed-to-checkout {
		margin-top: 1.25rem;
		border-radius: 0.5rem;
		height: 2.75rem;
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	}
`;

export const VariantsSection = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.75rem;

	.skeleton-card {
		border-radius: 0.375rem;
	}
`;

export const BodyBottomPricingSection = styled.div`
	margin-top: 1.25rem;
	z-index: 0;
	${PricingSection} {
		.price {
			.scratch-price {
				.original,
				.from {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
					color: ${COLORS.GRAY.G3};
				}
				.original {
					position: absolute;
				}
			}

			.final {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${COLORS.GRAY.G2};
			}
		}

		.discount-wrapper {
			margin-bottom: 0.0938rem;
			${SavedTag} {
				padding-top: 1px;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			}
		}
	}
`;

export const VariantDetailsCard = styled.div<{
	$selected: boolean;
	$hasScratchPrice: boolean;
	$isUnavailable?: boolean;
}>`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: center;

	padding: 0.75rem;
	border: 1px solid ${COLORS.GRAY.G6};
	border-radius: 0.375rem;
	cursor: pointer;
	gap: 0.375rem;

	.details-section {
		max-width: ${({ $hasScratchPrice }) =>
			$hasScratchPrice ? '12.625rem' : '13.25rem'};
		display: flex;
		flex-direction: column;

		.name {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
			color: ${COLORS.GRAY.G2};
		}

		.next-on {
			margin-top: 0.125rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			color: ${COLORS.TEXT.BEACH};
		}

		.description {
			margin-top: 0.125rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${COLORS.GRAY.G3};
		}
	}

	${({ $selected, $isUnavailable }) =>
		$selected
			? `
	    border: 1px solid ${COLORS.BRAND_COLORS.PURPS};
        background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
        ${PricingSection} {
			margin-left: 0.5rem;
            .price {
				max-width: 112px;
				flex-wrap: wrap;
				justify-content: end;
			.scratch-price .original, 
			.final { 
                color: ${COLORS.TEXT.PURPS_3};
                }
            }
        }
    `
			: !$isUnavailable
			? `
        :hover {
            transition: ease-in-out 300ms;
            border: 1px solid ${COLORS.GRAY.G5};
        }

        :active {
            transition: ease-in-out 300ms;
            transform: scale(0.98);
        }
    `
			: ''}

	${({ $isUnavailable }) =>
		$isUnavailable &&
		`
		cursor: default;
        background-color: ${COLORS.GRAY.G8};
		border: 1px solid ${COLORS.GRAY.G6};
		.details-section {
			.name, .description {
				color: ${COLORS.GRAY.G4};
			}
		}
	`}
`;

export const DropdownWrapper = styled.div<{ $open: boolean; $error: boolean }>`
	position: relative;

	.selected {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
		padding: 1.25rem 1rem;
		border: 1px solid ${COLORS.GRAY.G6};
		border-radius: 0.5rem;
		cursor: pointer;

		.text {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			color: ${COLORS.GRAY.G2};
			max-width: 90%;
		}

		svg {
			height: 1rem;
			width: 1rem;
			margin-left: 0.5rem;
			${({ $open }) => $open && 'transform: rotate(180deg);'};
			transition: ease-in-out 300ms;
		}

		${({ $error }) =>
			$error && `border: 1px solid ${COLORS.PRIMARY.WARNING_RED};`}
	}
	.error {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${COLORS.TEXT.WARNING_RED_1};
		margin-top: 0.375rem;
	}

	.options {
		position: absolute;
		z-index: 1;

		width: calc(100% + 2 * 0.75rem);
		padding: 0 0 0 0.75rem;
		border-radius: 0.625rem;
		background-color: ${COLORS.BRAND_COLORS.WHITE};
		transform: translate(-0.75rem, 0.25rem);
		box-shadow: 0px 4px 8px 0px #0000001f, 0px -1px 2px 0px #00000014;

		${({ $open }) => !$open && 'display: none;'}

		.options-wrapper {
			display: flex;
			flex-direction: column;
			gap: 0.75rem;
			padding-right: 0.75rem;
			overflow-y: auto;
			max-height: 20.25rem;
			::-webkit-scrollbar {
				-webkit-appearance: none;
				width: 7px;
			}
			::-webkit-scrollbar-thumb {
				border-radius: 4px;
				background-color: rgba(0, 0, 0, 0.5);
				-webkit-box-shadow: 0 0 1px rgba(255, 255, 255, 0.5);
			}

			${VariantDetailsCard} {
				:first-child {
					margin-top: 0.75rem;
				}
				:last-child {
					margin-bottom: 0.75rem;
				}
			}
		}
	}
`;

export const Header = styled.div<{
	$showHoHoExperimentV2?: boolean;
	$hasScrolled: boolean;
	$borderRadius?: string;
	$showHopOnHopOffRevampExperiment?: boolean;
	$showNewSelectPage?: boolean;
}>`
	position: relative;
	border-radius: 0.625rem 0.625rem 0 0;

	${({ $showHoHoExperimentV2, $hasScrolled }) =>
		$showHoHoExperimentV2
			? `
		height: 76px;
		background: ${COLORS.BRAND_COLORS.WHITE};
		${
			$hasScrolled &&
			`
			box-shadow: 0px 4px 8px 0px #0000001A;
			border-radius: 0;
		`
		}
	`
			: `
		height: 63px;
		background: #f8f8f8;
	`}

	min-width: 100%;
	display: flex;
	align-items: center;
	justify-content: space-between;

	border-bottom: 1px solid ${COLORS.GRAY.G6};

	${({ $showHopOnHopOffRevampExperiment }) =>
		$showHopOnHopOffRevampExperiment
			? `

		height: 90px;
		background: ${COLORS.BRAND_COLORS.WHITE};
		border-bottom: 0;
		gap: 0.5rem

`
			: ``};

	.more-dates {
		display: flex;
		flex-direction: column;
		justify-content: center;
		justify-content: center;
		align-items: center;
		box-sizing: border-box;
		width: 3.5625rem;
		height: ${$showHopOnHopOffRevampExperiment =>
			$showHopOnHopOffRevampExperiment ? 'max-content' : '100%'};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		font-weight: 300;
		gap: 0.25rem;
		color: ${COLORS.GRAY.G2};
		border-left: ${$showHopOnHopOffRevampExperiment =>
			$showHopOnHopOffRevampExperiment
				? 'none'
				: `1px solid ${COLORS.GRAY.G6}`};
		padding: 0.5rem 0.3438rem 0.4375rem;
		text-align: center;
		border-radius: 0 0.625rem 0 0;
		cursor: pointer;
		svg {
			width: 1.25rem;
			height: 1.25rem;
		}
		// disable hover on mobile
		@media (min-width: 768px) {
			:hover {
				background: ${COLORS.GRAY.G7};
			}
		}

		${({ $showHopOnHopOffRevampExperiment }) =>
			$showHopOnHopOffRevampExperiment &&
			`
		border-radius: 0.5rem;
		border: 1px solid ${COLORS.GRAY.G6};
		border-bottom: 2px solid ${COLORS.GRAY.G6};
		height: max-content;
	`}
	}

	@media (max-width: 768px) {
		${({ $showHoHoExperimentV2, $showNewSelectPage }) =>
			$showHoHoExperimentV2 &&
			!$showNewSelectPage &&
			`
		position: sticky;
		top: 56px;
		background: ${COLORS.BRAND_COLORS.WHITE};
		z-index: 2;
	`}
	}
	#selected-underline {
		width: 3rem;
		height: ${({ $showHopOnHopOffRevampExperiment }) =>
			$showHopOnHopOffRevampExperiment ? 0 : '0.1875rem'};
		border-radius: 0.375rem;
		background-color: ${COLORS.BRAND_COLORS.PURPS};
		position: absolute;
		bottom: -2px;
		transition: ease-in-out 150ms;
		left: 31px;
	}

	${({ $borderRadius }) =>
		$borderRadius &&
		`
			border-radius: ${$borderRadius};
			.more-dates {
				border-radius: ${$borderRadius};
			}
		`}
`;

export const HeaderDateItem = styled.div<{
	$selected?: boolean;
	$unavailable?: boolean;
	$showHoHoExperimentV2?: boolean;
	$showHopOnHopOffRevampExperiment?: boolean;
	$isSelectPageExperimentalFlow?: boolean;
}>`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	width: 3rem;
	height: 100%;
	cursor: pointer;
	${({ $showHoHoExperimentV2 }) =>
		$showHoHoExperimentV2
			? `
			height: 4.75rem;
			justify-content: flex-start;
			padding-top: 6px;
		`
			: 'height: 4rem;'}
	${({ $showHopOnHopOffRevampExperiment }) =>
		$showHopOnHopOffRevampExperiment &&
		`
			height: 4.4375rem; 
			margin-right: 0.5rem;
		`}
		${({ $isSelectPageExperimentalFlow }) =>
		$isSelectPageExperimentalFlow &&
		`	padding-top: 0;
		`}
	.item {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 2px 8px 8px 8px;
		${({ $showHoHoExperimentV2 }) =>
			$showHoHoExperimentV2 &&
			`
			padding-bottom: 6px;
		`}

		border-radius: 0.25rem;

		${({ $showHopOnHopOffRevampExperiment }) =>
			$showHopOnHopOffRevampExperiment &&
			`
			border-radius: 0.5rem;
		`}

		.day {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${COLORS.GRAY.G2};
		}
		.date {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			color: ${COLORS.GRAY.G2};
			font-size: 1.125rem;
			font-weight: 600;
			margin-top: 0.25rem;
		}

		.price {
			margin-top: 0.5rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			color: ${COLORS.GRAY.G2};
			${({ $showHopOnHopOffRevampExperiment }) =>
				$showHopOnHopOffRevampExperiment &&
				`
				font-weight: 500;
				`}
		}

		${({ $unavailable, $showHoHoExperimentV2 }) =>
			$unavailable
				? `
			cursor: default;
			color: ${COLORS.GRAY.G4};

			.day {
				color: ${COLORS.GRAY.G4};
			}
			.date {
				color: ${COLORS.GRAY.G4A};
			}
		`
				: `
			:active {
				${
					$showHoHoExperimentV2
						? `background: ${COLORS.GRAY.G8};`
						: `background: ${COLORS.GRAY.G7};`
				}
				
			}
			@media (min-width: 768px) { 
				:hover {
					background: ${COLORS.GRAY.G7};
				}
			}
		`}

		${({ $showHopOnHopOffRevampExperiment, $unavailable }) =>
			$showHopOnHopOffRevampExperiment &&
			`
			:hover {
				background: ${COLORS.GRAY.G8};
				border: 1px solid ${COLORS.GRAY.G6};
			}
			:active {
				background: ${COLORS.GRAY.G7};
				border-width: 0.98px;

			}
			
			:hover, :active {
				transition: background ease-in-out 150ms;
			}
			
			${
				$unavailable &&
				`
				:hover, :active {
					background-color: transparent;
					border: none;
				}
			`
			}
		`};
		${({ $selected, $unavailable, $showHopOnHopOffRevampExperiment }) =>
			!$unavailable &&
			$selected &&
			`
			.day, .date, .price {
				color: ${
					$showHopOnHopOffRevampExperiment
						? COLORS.GRAY.G2
						: COLORS.BRAND_COLORS.PURPS
				};
			}

        ${
			$showHopOnHopOffRevampExperiment &&
			`
			border: 1px solid ${COLORS.PURPS_LEVEL[40]};
			border-bottom: 2px solid ${COLORS.PURPS_LEVEL[40]};
			background: ${COLORS.BACKGROUND.FLOATING_PURPS};

			`
		}

		${
			!$unavailable &&
			$showHopOnHopOffRevampExperiment &&
			$selected &&
			`
			:hover {
				background: ${COLORS.PURPS_LEVEL[10]};
				border: 1px solid ${COLORS.PURPS_LEVEL[40]};
				border-bottom-width: 2px;
			}
			:active {
				background: #ECD9FF;
			}
		`
		}

		`}
	}
`;

export const HeaderMonthItem = styled.div<{
	$isBetween?: boolean;
	$showHoHoExperimentV2?: boolean;
	$showHopOnHopOffRevampExperiment?: boolean;
}>`
	width: 1.25rem;
	height: 2.8125rem;
	display: flex;
	justify-content: center;
	align-items: center;
	${({ $showHoHoExperimentV2 }) =>
		$showHoHoExperimentV2
			? `background: ${COLORS.GRAY.G7};`
			: 'background: #ebebeb;'}

	border-radius: ${({ $isBetween }) =>
		$isBetween ? '0.25rem' : '0 0.25rem 0.25rem 0'};
	.month-name {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		color: ${COLORS.GRAY.G3};

		transform: rotate(-90deg);
	}

	${({ $showHopOnHopOffRevampExperiment }) =>
		$showHopOnHopOffRevampExperiment
			? `
				height: 4.375rem; 
				margin: 0 0.75rem; 
				border-radius: 0.25rem;
			`
			: ''}
`;

export const SingleTimeSlotContainer = styled.div<{
	$topMargin?: boolean;
	$isSelectPageExperimentalFlow?: boolean;
}>`
	display: flex;
	flex-direction: column;
	align-items: start;
	justify-content: start;
	text-align: start;

	margin: 1.25rem 0 0.25rem;
	padding: 0.75rem;
	border-radius: 0.5rem;

	background-color: ${({ $isSelectPageExperimentalFlow }) =>
		$isSelectPageExperimentalFlow
			? COLORS.BRAND_COLORS.WHITE
			: COLORS.BACKGROUND.FADED_PALE};

	${({ $isSelectPageExperimentalFlow }) =>
		$isSelectPageExperimentalFlow &&
		`
		border: 1px solid ${COLORS.GRAY.G6};
		padding: 20px 24px;
		
		border-radius: 12px;
		margin-top: 0.5rem !important;
		margin-right: 0 !important;
		svg.min-clock path {
			stroke: ${COLORS.GRAY.G2} !important;
			fill:  ${COLORS.GRAY.G2} !important;
		}
      }
	`}

	&.single-variant {
		margin: 0;
		~ ${BodyBottomPricingSection} {
			margin-top: 1.25rem;

			@media (max-width: 768px) {
				margin-top: 1rem;
			}
		}
	}

	.only-available {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
	.time-slot {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		margin-top: 0.5rem;
	}
	.hours {
		display: flex;
		align-items: center;
		margin-top: ${({ $isSelectPageExperimentalFlow }) =>
			$isSelectPageExperimentalFlow ? '0.5rem' : '0.25rem'};

		p {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			display: flex;
			flex-direction: column;
		}

		svg {
			height: 12px;
			width: 12px;
			margin-top: 2px;
			margin-right: 4px;
			path {
				stroke: ${COLORS.TEXT.PEACHY_ORANGE_3};
				stroke-width: 0.5px;
			}
		}
	}
`;
