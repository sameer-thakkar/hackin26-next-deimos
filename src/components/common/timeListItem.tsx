import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { HpccShowTimingsSection } from 'Components/common/customHarryPotter';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceInfo from 'Components/common/priceInfo';
import TourSchedule from 'Components/desktop/tourSchedule';

import { LightningSvg } from 'Assets/svg/desktop/lightning';
import { ClockMin } from 'Assets/svg/selectScreen';

import { getHumanReadableTime } from 'Utils/dateUtils';
import { isElementInViewport } from 'Utils/gen';
import { moveContainer } from 'Utils/scrollUtils';
import { getProduct } from 'Utils/stateUtils';

import {
	AVAILABILITY_TYPE,
	BOOKING_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	HARRY_POTTER_CURSED_CHILD_TGID,
	INVENTORY_DURATION_TYPE,
	INVENTORY_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from './localizedTags/localizedSpan';

const TimeListWrapper = styled.div<{
	isSelectedOption?: boolean;
	isActive?: boolean;
	$isExperimentalCard?: boolean;
}>`
	display: grid;
	justify-content: space-between;
	grid-template-columns: auto auto;
	grid-template-areas: 'timeslot price' 'info price' 'booster booster';
	align-items: center;
	width: 100%;
	padding: 0.75rem 0.5rem;
	cursor: pointer;
	border-bottom: ${({ isSelectedOption }) =>
		isSelectedOption ? 'none' : `1px solid ${colors.GREY_DS.G7}`};

	.time-availability {
		display: flex;
		flex-direction: column;
		grid-area: timeslot;

		.single-time-slot {
			margin-top: 0.5rem;
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			color: ${colors.GREY['66']};
		}

		.time {
			text-align: left;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
			color: ${colors.GREY_DS.G2};
		}
	}

	.slot-info {
		grid-area: info;
		margin-top: 0.25rem;
		.slot-info-text {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
			color: ${colors.GREY_DS.G3};
		}
	}

	&.single-time-slot-mode {
		padding: 1rem 1.25rem;
		border-radius: 0.75rem;
		cursor: default;
		background-color: ${colors.FADED_PALE};
		.boosters-list {
			grid-row-gap: 0.625rem;
		}
		.slot-info:has(*) {
			margin-top: 0.5rem;
		}
		.slot-info:not(:has(*)) {
			margin-top: 0;
		}

		.time-availability {
			.single-time-slot {
				margin: 0 0 0.375rem;
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
				color: ${colors.PEACHY_ORANGE};
			}

			.time {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${colors.PEACHY_ORANGE};
			}
		}
	}

	.from-price-wrapper {
		display: grid;
		grid-row-gap: 0.25rem;

		.left-right-content {
			align-items: flex-end;
		}

		.discount {
			background: ${colors.SOOTHING_GREEN};
			color: ${colors.GREEN_3};
			${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
			padding: 0.125rem 0.25rem;
			border-radius: 2px;
			display: inline-block;
		}
	}

	.from-price-wrapper {
		.final-price {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			color: ${colors.GREY_DS.G3};
		}

		.original-price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		}
	}
	${({ isActive, isSelectedOption, $isExperimentalCard }) =>
		isActive && !isSelectedOption
			? `
      background: ${colors.PURPS_LEVEL[10]};
      border-radius: 0.25rem;
      ${
			$isExperimentalCard
				? `border: 1px solid ${colors.PURPS} !important;`
				: ''
		}
      &:not(.single-time-slot-mode) {
        .slot-info {
          .slot-info-text {
            color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
          }
        }
        .from-price-wrapper {
          .discount {
            background: ${colors.WHITE};
           color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
          }
        }
        .time-availability {
          .time {
           color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
          }
        }
    
        .from-price-wrapper {
          .right-content {
            .final-price {
              color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
            }
          }
        }
				.time-slot-booster {
					color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
				}
      }
      `
			: ''};
	&.hovered {
		border-radius: 0.25rem;
	}
	&:hover {
		&:not(.single-time-slot-mode) {
			${({ isActive, $isExperimentalCard }) =>
				!isActive && !$isExperimentalCard
					? `
          background: ${colors.GREY_DS.G8}; 
          border-radius: 0.25rem;
      `
					: `
      `}
		}
	}

	@media (max-width: 768px) {
		padding: 0.75rem;
		border: 0.0625rem solid;

		.time-availability {
			.time {
				font-weight: 500;
			}
		}

		.from-price-wrapper {
			display: grid;
			grid-row-gap: 0.25rem;

			.discount {
				background: ${$isExperimentalCard =>
					$isExperimentalCard ? '#088943' : colors.SOOTHING_GREEN};
				color: ${$isExperimentalCard =>
					$isExperimentalCard ? colors.WHITE : colors.GREEN_3};
				${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
				padding: 0.125rem 0.25rem;
				border-radius: 2px;
				display: inline-block;
			}
		}

		.from-price-wrapper {
			.final-price {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
				${$isExperimentalCard =>
					$isExperimentalCard && `color: ${colors.GREY_DS.G2};`}
			}

			.original-price {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			}
		}

		&.single-time-slot-mode {
			margin-top: 0;
			width: auto;
		}

		${({ isActive, $isExperimentalCard }) =>
			isActive
				? `
			background: ${colors.PURPS_LEVEL[10]};
			color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
			border-color: transparent;
			
			.time-availability {
				.time,
				.single-time-slot {
					color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
				}
			}
			
			.from-price-wrapper {
				.final-price,
				.original-price {
					color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
				}
				.discount { 
					background:${colors.SOFT_WHITE};
					color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
				}
			}
			
			&:not(.single-time-slot-mode) {
				.slot-info {
					.slot-info-text {
						color: ${!$isExperimentalCard ? colors.PURPS : colors.PURPS_DARK};
					}
				}
			}
			&.single-time-slot-mode {
				color: ${colors.PEACHY_ORANGE}
			}
		`
				: `
			border-color: ${colors.GREY['E2']};
		`};

		box-sizing: border-box;
		border-radius: 0.375rem;
	}
`;

const TimeListStrip = styled.div<{ $isExperimentalFlow?: boolean }>`
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 0.375rem;
	padding: 1rem 1.25rem;
	border-radius: 0.75rem;
	cursor: default;
	background-color: ${({ $isExperimentalFlow }) =>
		$isExperimentalFlow ? colors.PURPS_LEVEL[10] : colors.FADED_PALE};

	div {
		color: ${colors.PEACHY_ORANGE};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
	.min-clock {
		height: 1rem;
		width: 1rem;
		path {
			stroke: ${colors.PEACHY_ORANGE};
		}
	}

	@media (max-width: 768px) {
		align-items: start;
		.min-clock {
			margin-top: 0.0313rem;
		}
	}
`;

const Time = styled.span`
	@media (max-width: 768px) {
		display: block;
	}
`;

const SlotInfo = styled.div`
	margin-bottom: 0.5rem;
	display: flex;
	align-items: center;
	.booster-text {
		color: ${colors.PEACHY_ORANGE};
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	}
	&& svg {
		height: 0.75rem;
		width: 0.75rem;
	}
	&& svg.min-clock path {
		stroke: ${colors.PEACHY_ORANGE};
	}
	&& svg.hour-glass path {
		fill: ${colors.PEACHY_ORANGE};
	}

	&:last-child {
		margin-bottom: 0;
	}
`;

const PriceBlock = styled.div<{ $isActive?: boolean }>`
	display: grid;
	align-self: start;
	grid-area: price;

	.discount-price {
		text-decoration: line-through;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${({ $isActive }) =>
			$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G3};
		margin-top: 0.25rem;
	}
`;

const Booster = styled.div`
	grid-area: booster;
	color: ${colors.GREY_DS.G3};
	margin-top: 0.75rem;
	display: grid;
	grid-column-gap: 0.25rem;
	grid-template-columns: auto auto;
	justify-content: left;
	&,
	&& span {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)}
	}
`;

type Props = React.HTMLAttributes<HTMLDivElement> & {
	tgid?: string;
	timeSlot?: string;
	isActive?: boolean;
	isHovered?: boolean;
	singleTimeSlotMode?: boolean;
	onDropDownItemSelect?: (...args: any[]) => any;
	priceTag?: any;
	hasSingleVariant?: any;
	duration?: any;
	inventoryType?: any;
	openCloseTime?: any;
	isSelectedOption?: any;
	tour?: any;
	inventory?: any;
	isExperimentalCard?: boolean;
	isCrossSell?: boolean;
};

const TimeListItem = ({
	tgid,
	isActive,
	timeSlot,
	singleTimeSlotMode,
	onDropDownItemSelect,
	priceTag = {},
	hasSingleVariant = false,
	duration,
	inventoryType,
	openCloseTime,
	isSelectedOption,
	isHovered = false,
	tour,
	inventory,
	isExperimentalCard,
	isCrossSell = false,
}: Props) => {
	const timeItemRef = useRef(null) as any;

	useEffect(() => {
		let timeoutId: NodeJS.Timeout | null = null;

		if (
			isActive &&
			timeItemRef.current &&
			!isElementInViewport(timeItemRef?.current) &&
			document.getElementById('time-wrapper')
		) {
			timeoutId = setTimeout(() => {
				moveContainer(
					document.getElementById('time-wrapper') as any,
					timeItemRef.current,
					100,
				);
			}, 600);
		}

		return () => {
			if (timeoutId) {
				clearTimeout(timeoutId);
			}
		};
	}, [isActive, timeItemRef]);

	const getBooster = ({ inventory }: any) => {
		if (inventory) {
			const remaining = inventory?.paxAvailability?.reduce(
				(accSum: any, paxGroup: any) => paxGroup?.remaining + accSum,
				0,
			);
			const availability = inventory?.paxAvailability?.[0]?.availability;

			if (
				availability === AVAILABILITY_TYPE.LIMITED &&
				remaining < 10 &&
				remaining > 0
			) {
				return (
					<Booster className={`time-slot-booster`}>
						<span role='img' aria-label='limited icon'>
							<LightningSvg height='14' width='14' />
						</span>
						{remaining === 1
							? strings.VPVI_TICKET_LEFT
							: strings.formatString(
									strings.VPVI_TICKETS_LEFT,
									remaining,
							  )}
					</Booster>
				);
			}
		}
		return null;
	};

	const durationText = duration
		? strings.formatString(strings.VPVD_FIXED, duration)
		: null;

	const isSharedAirportTransferFlow =
		useSelector(state => getProduct(state, tour?.productId)?.flowType) ===
		BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER;

	if (
		singleTimeSlotMode &&
		openCloseTime &&
		inventory &&
		inventoryType !== INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
	) {
		const { startTime, endTime } = inventory;

		return (
			<TimeListStrip
				className='timelist-strip'
				$isExperimentalFlow={isExperimentalCard}
			>
				<ClockMin className='min-clock' />
				<div className='single-time-slot'>
					{isSharedAirportTransferFlow
						? strings.SHARED_AIRPORT_TRANSFER.TRAVEL_ANY_TIME
						: strings.VPTLI_ENTER_INFO}
					{': '}
					<Time>
						{strings.formatString(
							'{0} - {1}',
							getHumanReadableTime(startTime),
							getHumanReadableTime(endTime),
						)}
					</Time>
				</div>
			</TimeListStrip>
		);
	}

	if (tgid === HARRY_POTTER_CURSED_CHILD_TGID) {
		return <HpccShowTimingsSection inventory={inventory} />;
	}

	return (
		<TimeListWrapper
			isActive={isActive}
			data-active={isActive}
			data-qa-marker='time-list-item'
			$isExperimentalCard={isExperimentalCard}
			isSelectedOption={isSelectedOption}
			className={`${isHovered && !isActive ? 'hovered' : ''} ${
				singleTimeSlotMode ? 'single-time-slot-mode' : ''
			}`}
			ref={timeItemRef}
			// @ts-expect-error TS(2769): No overload matches this call.
			onClick={
				onDropDownItemSelect
					? () => onDropDownItemSelect(timeSlot)
					: null
			}
		>
			<div className='time-availability'>
				<Conditional if={singleTimeSlotMode}>
					<LP className='single-time-slot'>
						{inventoryType !==
						INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
							? openCloseTime
								? strings.VPTLI_ENTER_INFO
								: strings.AVAILABLE_ONLY_ON_TIME
							: strings.AVAILABLE_ONLY_ON_TIME}
					</LP>
				</Conditional>

				<Conditional if={timeSlot !== FLEXIBLE_START_TIME}>
					<LSpan
						data-qa-marker='timelistitem-slot'
						className={`time ${isActive ? 'active' : ''}`}
					>
						{getHumanReadableTime(timeSlot)}
					</LSpan>
				</Conditional>
			</div>
			<div className='slot-info'>
				<Conditional if={openCloseTime && !singleTimeSlotMode}>
					<SlotInfo>
						<span className='slot-info-text'>{openCloseTime}</span>
					</SlotInfo>
				</Conditional>

				<Conditional
					// This condition is copied from TourSchdule component
					if={singleTimeSlotMode && tour && inventory?.length}
				>
					<SlotInfo>
						<TourSchedule tour={tour} inventory={inventory} />
					</SlotInfo>
				</Conditional>

				<Conditional
					if={
						durationText &&
						!singleTimeSlotMode &&
						inventoryType?.endsWith(
							INVENTORY_DURATION_TYPE.FIXED_DURATION,
						)
					}
				>
					<SlotInfo>
						<span className='slot-info-text'>{durationText}</span>
					</SlotInfo>
				</Conditional>
			</div>

			<Conditional if={!singleTimeSlotMode}>
				<PriceBlock
					data-qa-marker='timelistitem-price-block'
					$isActive={isActive}
					className={isActive ? `price-block` : ``}
				>
					<PriceInfo
						priceTag={priceTag}
						hasSingleVariant={hasSingleVariant}
						isCrossSell={isCrossSell}
					/>
				</PriceBlock>
			</Conditional>
			{getBooster({ inventory })}
		</TimeListWrapper>
	);
};

export default TimeListItem;
