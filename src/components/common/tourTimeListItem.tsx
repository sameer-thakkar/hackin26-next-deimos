import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceInfo from 'Components/common/priceInfo';

import { getHumanReadableTime } from 'Utils/dateUtils';

import { INVENTORY_DURATION_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from './localizedTags/localizedSpan';

const TourTimeList = styled.div<{ isActive?: boolean }>`
	display: grid;
	justify-content: space-between;
	grid-template-columns: auto auto;
	grid-template-areas: 'timeslot price' 'info price';
	align-items: center;
	width: 100%;
	padding: 1.2rem 0;
	cursor: pointer;

	.time-availability {
		display: flex;
		flex-direction: column;
		grid-area: timeslot;

		.single-time-slot {
			margin-top: 0.8rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${colors.GREY['66']};
		}

		.time {
			text-align: left;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
			color: ${colors.GREY['44']};
		}
	}

	.slot-info {
		grid-area: info;
		margin-top: 0.4rem;
	}

	&.single-time-slot-mode {
		padding: 1.2rem 1.6rem;
		border-radius: 6px;
		cursor: default;
		background-color: ${colors.FADED_PALE};

		.time-availability {
			.single-time-slot {
				margin: 0 0 0.8rem;
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
				color: ${colors.GREY['44']};
			}

			.time {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${colors.GREY['44']};
			}
		}
	}

	.from-price-wrapper {
		display: grid;
		grid-row-gap: 0.4rem;

		.left-right-content {
			align-items: flex-end;
		}

		.discount {
			background: ${colors.SOOTHING_GREEN};
			color: ${colors.GREEN_3};
			${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
			padding: 0.2rem 0.4rem;
			border-radius: 2px;
			display: inline-block;
		}
	}

	.from-price-wrapper {
		.final-price {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			color: ${colors.GREY['44']};
		}

		.original-price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			color: ${colors.GREY['66']};
		}
	}

	&:hover {
		&:not(.single-time-slot-mode) {
			.slot-info {
				.slot-info-text {
					color: ${colors.PURPS};
				}
			}
		}
	}

	@media (max-width: 768px) {
		padding: 1.2rem;
		border: 0.1rem solid;

		.time-availability {
			.time {
				font-weight: 500;
			}
		}

		.from-price-wrapper {
			display: grid;
			grid-row-gap: 0.4rem;

			.discount {
				background: ${colors.SOOTHING_GREEN};
				color: ${colors.GREEN_3};
				${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
				padding: 0.2rem 0.4rem;
				border-radius: 2px;
				display: inline-block;
			}
		}

		.from-price-wrapper {
			.final-price {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			}

			.original-price {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			}
		}

		&.single-time-slot-mode {
			margin-top: 2rem;
		}

		${({ isActive }) =>
			isActive
				? `
			background: ${colors.PURPS_LEVEL[10]};
			color: ${colors.PURPS};
			border-color: transparent;
			
			.time-availability {
				.time,
				.single-time-slot {
					color: ${colors.PURPS};
				}
			}
			
			.from-price-wrapper {
				.final-price,
				.original-price {
					color: ${colors.PURPS};
				}
				.discount { 
					background:${colors.SOFT_WHITE};
					color: ${colors.PURPS};
				}
			}
			
			&:not(.single-time-slot-mode) {
				.slot-info {
					.slot-info-text {
						color: ${colors.PURPS};
					}
				}
			}
		`
				: `
			border-color: ${colors.GREY['E2']};
		`};

		box-sizing: border-box;
		border-radius: 0.6rem;
	}
`;

const SlotInfo = styled.div`
	margin-bottom: 0.8rem;
	display: flex;
	align-items: center;

	.slot-info-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['44']};
	}

	&:last-child {
		margin-bottom: 0;
	}
`;

const PriceBlock = styled.div`
	display: grid;
	align-self: start;
	grid-area: price;
`;

type Props = {
	timeSlot: string;
	isActive: boolean;
	singleTimeSlotMode: boolean;
	onDropDownItemSelect: (...args: any[]) => any;
	priceTag: Record<string, any>;
	isSingleTour?: boolean;
	duration: any;
	inventoryType: any;
	openCloseTime: any;
};

const TourTimeListItem = ({
	isActive,
	timeSlot,
	singleTimeSlotMode,
	onDropDownItemSelect,
	priceTag = {},
	isSingleTour = false,
	duration,
	inventoryType,
	openCloseTime,
}: Props) => (
	<TourTimeList
		isActive={isActive}
		className={singleTimeSlotMode ? 'single-time-slot-mode' : ''}
		// @ts-expect-error TS(2769): No overload matches this call.
		onClick={
			onDropDownItemSelect ? () => onDropDownItemSelect(timeSlot) : null
		}
	>
		<div className='time-availability'>
			<Conditional if={singleTimeSlotMode}>
				<LP className='single-time-slot'>
					{strings.AVAILABLE_ONLY_ON_TIME}
				</LP>
			</Conditional>
			<LSpan className={`time ${isActive ? 'active' : ''}`}>
				{getHumanReadableTime(timeSlot).toUpperCase()}
			</LSpan>
		</div>
		<div className='slot-info'>
			<Conditional if={openCloseTime}>
				<SlotInfo>
					<span className='slot-info-text'>{openCloseTime}</span>
				</SlotInfo>
			</Conditional>

			<Conditional
				if={
					duration &&
					inventoryType?.endsWith(
						INVENTORY_DURATION_TYPE.FIXED_DURATION,
					)
				}
			>
				<SlotInfo>
					<span className='slot-info-text'>
						{strings.formatString(strings.VPVD_FIXED, duration)}
					</span>
				</SlotInfo>
			</Conditional>
		</div>

		<Conditional if={!singleTimeSlotMode}>
			<PriceBlock className={isActive ? `price-block` : ``}>
				<PriceInfo priceTag={priceTag} hasSingleTour={isSingleTour} />
			</PriceBlock>
		</Conditional>
	</TourTimeList>
);

export default TourTimeListItem;
