/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { StyledBanner } from 'Components/common/bookPageBanner';
import { SingleTimeSlotContainer } from 'Components/common/DvtPicker/styles';
import {
	BreakupRow,
	Separator,
	TotalPayableWrapper,
} from 'Components/mobile/priceSummary/styles';
import { Header } from 'Components/mobile/slideUpPopup';

import TYPE_LABELS from 'Static/typography/labels';

import {
	CorePersonSelection,
	RemainingPaxCount,
	TourPersonSelectionWrapper,
} from '../personSelection';
import { PaxSelectionHeading } from '../selectPaxScreen/styles';

export const DatePaxSelectorWrapper = styled.div<{
	$hasScrolled?: boolean;
	$selectionStep?: string;
}>`
	position: relative;
	z-index: 1002;
	${Header} {
		margin-bottom: 1.25rem;
		p {
			margin-right: 1rem;
			width: 100%;
			white-space: nowrap;
			overflow-x: hidden;
			text-overflow: ellipsis;
			vertical-align: middle;
		}
	}

	.slideup-popup-content-wrapper {
		padding-bottom: 0;
		display: flex;
		flex-direction: column;
		.popup-header {
			margin: 0;
			${({ $hasScrolled }) =>
				$hasScrolled
					? 'box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1);'
					: ''}
			p {
				margin: 0;
			}
			.fade-in-animate {
				width: calc(100% - 8px);
				white-space: nowrap;
				overflow-x: hidden;
				text-overflow: ellipsis;
				vertical-align: middle;
			}
			.mobile-popup-close-button {
				height: 30px;
				width: 30px;
				display: flex;
				justify-content: center;
				align-items: center;
				background-color: ${COLORS.GRAY.G8};
				border-radius: 0.25rem;
				margin-left: -8px;
				margin-top: -4px;
				svg {
					height: 1rem;
					width: 1rem;
					path {
						stroke: ${COLORS.GRAY.G2};
					}
				}
			}
		}
		.slideup-popup-slide-body {
			display: flex;
			flex: 1;
			position: relative;
			overflow-y: auto;
			${({ $selectionStep }) =>
				$selectionStep === 'PAX' &&
				`
				padding-bottom: 5.25rem;
			`}
			${PaxSelectionHeading} {
				display: none;
			}

			.fade-in-animate {
				padding-top: 1.25rem;
				padding-bottom: 3rem;
			}
			.calendar-wrapper {
				height: 85vh;
			}
		}
	}
`;

export const DatePaxSelectorContent = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;

	${SingleTimeSlotContainer} {
		margin: 0;
	}
`;

export const SelectionContainer = styled.div`
	display: flex;
	justify-content: space-between;

	border: 1px solid ${COLORS.GRAY.G6};
	border-radius: 0.75rem;
	padding: 1.25rem 0.75rem;

	.selection {
		display: flex;
		align-items: center;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		color: ${COLORS.GRAY.G2};
		svg {
			margin-right: 0.5rem;
			height: 1rem;
			width: 1rem;
			path {
				stroke: ${COLORS.GRAY.G2};
			}
		}
	}

	.edit {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};

		color: ${COLORS.TEXT.BEACH};
	}
`;

export const TimeSlotsWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
`;

export const TimeSelectionStepHeader = styled.div`
	display: flex;
	align-items: center;
	justify-content: flex-start;

	.text {
		margin-left: 0.75rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${COLORS.GRAY.G2};
	}
	.back {
		svg {
			height: 1.25rem;
			width: 1.25rem;
			transform: rotate(180deg);
		}
	}
`;

export const PaxSelectionContainer = styled.div`
	display: flex;
	flex-direction: column;

	margin: 0;

	border-radius: 0.75rem;
	border: 1px solid ${COLORS.GRAY.G6};

	.header {
		display: flex;
		align-items: center;

		padding: 1.25rem 0.75rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		color: ${COLORS.GRAY.G2};

		border-bottom: 1px solid ${COLORS.GRAY.G6};
		svg {
			height: 1rem;
			width: 1rem;
			margin-right: 0.5rem;
		}
	}

	.selection {
		padding: 0 0.75rem;

		${RemainingPaxCount} {
			margin-top: 1rem;
		}

		${TourPersonSelectionWrapper} {
			&.mobile-person-selection {
				margin-top: 0 !important;
				padding-bottom: 0;

				${CorePersonSelection} {
					grid-row-gap: 0;
					.person-profile {
						margin-top: 1rem;
						width: 100%;
						grid-template-columns: 1fr 1fr 1fr;
						.profile-description {
							.profile-type {
								white-space: pre-wrap; /* CSS property that allows line breaking */
								hyphens: auto;
							}
						}
						:last-of-type {
							/* border-bottom: none; */
							padding-bottom: 1.25rem;
						}
					}
				}

				${Separator} {
					display: none;
				}

				${TotalPayableWrapper} {
					display: none;
				}

				${BreakupRow} {
					padding: 1rem 0;
					margin: 0;
					border-top: 1px dashed ${COLORS.GRAY.G6};
				}
			}
		}
	}

	${StyledBanner} {
		width: calc(100% + 2rem - 8px);
		margin-left: -12px;
		border-radius: 0;
		.markdown-container {
			width: 100%;
			margin: 0;
			padding: 0.5rem 1rem;
			border-radius: 0;
			background-color: #f7f7f7;
			p {
				max-width: calc(100% + 2rem - 8px);
			}
		}
	}
`;

export const BottomBar = styled.div`
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100%;

	display: flex;
	flex-direction: column;

	justify-content: space-between;
	align-items: center;

	padding: 0.75rem 1rem;
	box-shadow: 0px -4px 12px 0px #00000014;
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	.total-payable {
		width: 100%;
		display: flex;
		justify-content: space-between;
		margin-bottom: 1rem;
		span {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${COLORS.GRAY.G2};
		}
	}
`;

export const LoaderWrapper = styled.div`
	height: 100%;
	width: 100%;
	position: absolute;
	top: 0;
	display: flex;
	justify-content: center;
	align-items: center;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
`;
