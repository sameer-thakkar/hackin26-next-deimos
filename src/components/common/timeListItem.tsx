import React, { memo, useCallback, useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { HpccShowTimingsSection } from 'Components/common/customHarryPotter';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceInfo from 'Components/common/priceInfo';
import TourSchedule from 'Components/desktop/tourSchedule';

import { LightningSvg } from 'Assets/svg/desktop/lightning';
import { HourGlassIcon } from 'Assets/svg/scarcityBoosters';
import { ClockMin } from 'Assets/svg/selectScreen';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	shouldTriggerScarcityBoosterExperiment,
	useScarcityBoosters,
} from 'Hooks/useScarcityBoosters';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { isElementInViewport } from 'Utils/gen';
import { isSingleVariantProduct } from 'Utils/productUtils';
import { moveContainer } from 'Utils/scrollUtils';
import {
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedDate,
	getSelectedTourId,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	AVAILABILITY_TYPE,
	BOOKING_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	HARRY_POTTER_CURSED_CHILD_TGID,
	INVENTORY_DURATION_TYPE,
	INVENTORY_TYPE,
	SCARCITY_BOOSTER_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from './localizedTags/localizedSpan';
import { TimeSlotLevelBooster } from './scarcityBoosters/TimeSlotLevelBooster';
import { VariantLevelBooster } from './scarcityBoosters/VariantLevelBooster';

const TimeListWrapper = styled.div<{
	isSelectedOption?: boolean;
	isActive?: boolean;
	$isExperimentalCard?: boolean;
	$showScarcityBoostersTimeListItem?: boolean;
	$showTimeslotLevelBooster?: boolean;
	$isScarcityBoosterWithSingleTimeSlotMode?: boolean;
	$usingScarcityBoosters?: boolean;
	$isLastItem?: boolean;
	$showNewTimeSlot?: boolean;
	$preventMarginTop?: boolean;
	$preventMarginBottom?: boolean;
}>`
	display: grid;
	justify-content: space-between;
	grid-template-columns: auto auto;
	grid-template-areas: 'timeslot price' 'info price' 'booster booster';
	align-items: center;
	width: 100%;
	padding: 0.75rem 0.5rem;
	cursor: pointer;
	border-bottom: ${({ isSelectedOption, $isLastItem }) =>
		isSelectedOption || $isLastItem
			? 'none'
			: `1px solid ${colors.GREY_DS.G7}`};
	overflow: hidden;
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
	${({ $showScarcityBoostersTimeListItem }) =>
		!$showScarcityBoostersTimeListItem &&
		`
		&.hovered {
			border-radius: 0.25rem;
		}
	`}

	&:hover {
		&:not(.single-time-slot-mode) {
			${({
				isActive,
				$isExperimentalCard,
				$showScarcityBoostersTimeListItem,
			}) => {
				if ($showScarcityBoostersTimeListItem && !isActive) {
					return `
                    border: 1px solid ${colors.PURPS};
                `;
				}
				if (
					!isActive &&
					!$isExperimentalCard &&
					!$showScarcityBoostersTimeListItem
				) {
					return `
                    background: ${colors.GREY_DS.G8}; 
                    border-radius: 0.25rem;
                `;
				}
				return '';
			}}
		}
	}

	${({
		$showScarcityBoostersTimeListItem,
		$isExperimentalCard,
		isActive,
		$showTimeslotLevelBooster,
		isSelectedOption,
		$preventMarginBottom,
	}) =>
		$showScarcityBoostersTimeListItem &&
		`
		padding: 0.75rem;
		border: 0.0625rem solid;
		border-radius: 0.5rem;
		position: relative;
		margin-bottom: ${$preventMarginBottom ? '0' : '0.75rem'};

		.slot-info {
			${$showTimeslotLevelBooster ? 'margin-bottom: 0.625rem;' : ''}
		}
	
		.time-availability {
			.time {
				font-weight: 500;
			}
		}

		.from-price-wrapper {
			display: grid;
			grid-row-gap: 0.25rem;

			.discount {
				background: ${$isExperimentalCard ? '#088943' : colors.SOOTHING_GREEN};
				color: ${$isExperimentalCard ? colors.WHITE : colors.GREEN_3};
				${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
				padding: 0.125rem 0.25rem;
				border-radius: 2px;
				display: inline-block;
			}
		}

		.from-price-wrapper {
			.final-price {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
				${$isExperimentalCard && `color: ${colors.GREY_DS.G2};`}
			}

			.original-price {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			}
		}

		&.single-time-slot-mode {
			margin-top: 0;
			width: auto;
		}

		${
			isActive && !isSelectedOption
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
			border-color: ${isSelectedOption ? 'transparent' : colors.GREY.E2};
		`
		};

		box-sizing: border-box;
	`}

	@media (max-width: 768px) {
		padding: 0.75rem;
		border: 0.0625rem solid;

		.slot-info {
			${({ $showTimeslotLevelBooster }) =>
				$showTimeslotLevelBooster ? 'margin-bottom: 0.625rem;' : ''}
		}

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

	${({ $isScarcityBoosterWithSingleTimeSlotMode, $usingScarcityBoosters }) =>
		$isScarcityBoosterWithSingleTimeSlotMode &&
		`

		&.single-time-slot-mode {
			padding: ${$usingScarcityBoosters ? '1.5rem 1.5rem 0.75rem' : '0.75rem 1.5rem'};
			background-color: ${colors.WHITE};
			border: solid 1px ${colors.GREY_DS.G6};
			position: relative;
			overflow: visible;

			.time-availability {
				.single-time-slot {
					color: ${colors.GREY_DS.G2};
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
				}
				.time {
					color: ${colors.GREY_DS.G2};
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
				}
			}
		}
		
		.variant-level-booster {
			position: absolute;
			top: -12px;
			left: 1.5rem;
		}

		@media (max-width: 768px) {
			&.single-time-slot-mode {
				padding: 1rem;
				padding-bottom: 0.5rem;
				margin-top: ${({ $preventMarginTop = false }) =>
					$preventMarginTop ? '0' : '1rem !important'};


				.time-availability {
					.single-time-slot {
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
					}
					.time {
						${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
					}
				}
			}
		}
			
	`}

	${({ $showNewTimeSlot }) =>
		$showNewTimeSlot
			? `
		background-color: white !important;
		border: 1px solid #c4c4c4 !important;
		padding-bottom: 1rem !important;
		.time-availability {
			.single-time-slot {
				margin: 0 0 0.375rem;
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
				color: ${colors.GREY['22']} !important;
			}
			.time {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${colors.GREY['22']} !important;
			}
		}
		`
			: ''}
`;

const TimeListStrip = styled.div<{
	$isExperimentalFlow?: boolean;
	$isScarcityBoosterWithSingleTimeSlotMode?: boolean;
	$showNewTimeSlot?: boolean;
}>`
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 0.375rem;
	padding: 1rem 1.25rem;
	border-radius: 0.75rem;
	cursor: default;
	background-color: ${({ $isExperimentalFlow }) =>
		$isExperimentalFlow ? colors.PURPS_LEVEL[10] : colors.FADED_PALE};

	div.single-time-slot {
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

	${({ $isScarcityBoosterWithSingleTimeSlotMode }) =>
		$isScarcityBoosterWithSingleTimeSlotMode &&
		`
		padding: 1.5rem 1.5rem 1.25rem;
		background-color: ${colors.WHITE};
		border: solid 1px ${colors.GREY_DS.G6};
		position: relative;

		.header {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
			color: ${colors.GREY_DS.G2};
		}

		.descriptor {
			display: flex;
			justify-content: flex-start;
			align-items: center;
			margin-top: 0.5rem;
			
			&.duration {
				svg {
					margin-right: 6px;
					margin-top: 1px;
				}	
			}

			.descriptor-icon { 
				margin-right: 6px;
				margin-top: 1px;

				path {
					stroke: ${colors.GREY_DS.G3};
				}
			}
			.descriptor-text {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
				color: ${colors.GREY_DS.G3};
			}
		}

		.variant-level-booster {
			position: absolute;
			top: -12px;
		}


		@media (max-width: 768px) {
			padding: 1rem;
			margin-top: 0.875rem;
			
			.header {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
				color: ${colors.GREY['22']};
			}

			.descriptor {
				.descriptor-icon { 
					margin-top: 2px;
				}

				.descriptor-text {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
				}
			}
		}
	`}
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
	timeSlot?: string | null;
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
	showScarcityBoostersTimeListItem?: boolean;
	tourId?: any;
	isLastItem?: boolean;
	showNewTimeSlot?: boolean;
	preventMarginTop?: boolean;
	isCombo?: boolean;
	preventMarginBottom?: boolean;
};

const TimeListItem = memo(
	({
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
		showScarcityBoostersTimeListItem,
		tourId,
		isLastItem = false,
		showNewTimeSlot = false,
		preventMarginTop = false,
		preventMarginBottom = false,
		isCombo = false,
	}: Props) => {
		const intlAdapter = useIntlAdapter();
		const timeItemRef = useRef(null) as any;

		const {
			shouldShowTimeslotLevelLikelyToSelloutBooster,
			shouldShowTimeslotLevelTicketsRemainingBooster,
			toursWithTopLevelXTicketsLeft,
			toursWithTopLevelLikelyToSellOut,
		} = useScarcityBoosters();

		const showTimeslotLevelLikelyToSelloutBooster =
			shouldShowTimeslotLevelLikelyToSelloutBooster(inventory);
		const { shouldShowTicketsRemainingBooster, remaining } =
			shouldShowTimeslotLevelTicketsRemainingBooster({ inventory });

		const { pricing, selectedDate, hsid, selectedTourId, product } =
			useAppSelector(state => {
				return {
					hsid: getSandboxID(state),
					pricing: getPricing(state, tour?.productId) ?? {},
					product: getProduct(state, tour?.productId) ?? {},
					selectedDate: getSelectedDate(state, tour?.productId),
					selectedTourId: getSelectedTourId(state, tour?.productId),
				};
			});

		const isSingleVariantTgid = isSingleVariantProduct(product);

		const usingScarcityBoosters =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate });

		const isScarcityBoosterWithSingleTimeSlotMode =
			usingScarcityBoosters && singleTimeSlotMode;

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

		const handleClick = useCallback(() => {
			if (onDropDownItemSelect) {
				onDropDownItemSelect(timeSlot);
			}
		}, [onDropDownItemSelect, timeSlot]);

		const getBooster = ({ inventory }: any) => {
			if (inventory) {
				const remaining = inventory?.paxAvailability?.reduce(
					(accSum: any, paxGroup: any) =>
						paxGroup?.remaining + accSum,
					0,
				);
				const availability =
					inventory?.paxAvailability?.[0]?.availability;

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
								? intlAdapter.t('VPVI_TICKET_LEFT')
								: intlAdapter.formatString(
										intlAdapter.t('VPVI_TICKETS_LEFT'),
										remaining,
								  )}
						</Booster>
					);
				}
			}
			return null;
		};

		const durationText =
			duration &&
			inventoryType?.endsWith(INVENTORY_DURATION_TYPE.FIXED_DURATION)
				? intlAdapter.formatString(
						intlAdapter.t('VPVD_FIXED'),
						duration,
				  )
				: null;

		const isSharedAirportTransferFlow = useAppSelector(
			state =>
				getProduct(state, tour?.productId)?.flowType ===
				BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER,
		);

		const isPointToPointTransferFlow = useAppSelector(
			state =>
				getProduct(state, tour?.productId)?.flowType ===
				BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT,
		);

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
					$isScarcityBoosterWithSingleTimeSlotMode={
						isScarcityBoosterWithSingleTimeSlotMode ||
						showNewTimeSlot
					}
					$showNewTimeSlot={showNewTimeSlot}
				>
					<Conditional
						if={
							!isScarcityBoosterWithSingleTimeSlotMode &&
							!showNewTimeSlot
						}
					>
						<ClockMin className='min-clock' />
						<div className='single-time-slot operating-hours'>
							{isSharedAirportTransferFlow ||
							isPointToPointTransferFlow
								? intlAdapter.t(
										'SHARED_AIRPORT_TRANSFER.TRAVEL_ANY_TIME',
								  )
								: intlAdapter.t('VPTLI_ENTER_INFO')}
							{': '}
							<Time>
								{intlAdapter.formatString(
									'{0} - {1}',
									// @ts-ignore-next-line to be fixed by code owners
									getHumanReadableTime(startTime),
									getHumanReadableTime(endTime),
								)}
							</Time>
						</div>
					</Conditional>
					<Conditional
						if={
							isScarcityBoosterWithSingleTimeSlotMode ||
							showNewTimeSlot
						}
					>
						<Conditional
							if={
								hasSingleVariant &&
								isSingleVariantTgid &&
								(toursWithTopLevelXTicketsLeft[
									String(selectedTourId)
								] ||
									!toursWithTopLevelLikelyToSellOut.includes(
										String(selectedTourId),
									))
							}
						>
							<VariantLevelBooster
								boosterType={
									shouldShowTicketsRemainingBooster
										? SCARCITY_BOOSTER_TYPE.X_TICKETS_LEFT
										: SCARCITY_BOOSTER_TYPE.LIKELY_TO_SELL_OUT
								}
								ticketCount={
									shouldShowTicketsRemainingBooster
										? remaining
										: undefined
								}
								showIcon
							/>
						</Conditional>
						<div className='single-time-slot'>
							<div className='header'>
								{isSharedAirportTransferFlow
									? intlAdapter.t(
											'SHARED_AIRPORT_TRANSFER.TRAVEL_ANY_TIME',
									  )
									: intlAdapter.t('VPTLI_ENTER_INFO')}
							</div>
							<div className='descriptor operating-hours'>
								<ClockMin className='descriptor-icon min-clock' />
								<span className='descriptor-text'>
									{intlAdapter.formatString(
										'{0} - {1}',
										// @ts-ignore-next-line to be fixed by code owners
										getHumanReadableTime(startTime),
										getHumanReadableTime(endTime),
									)}
								</span>
							</div>

							<Conditional if={durationText}>
								<div className='descriptor operating-hours duration'>
									<HourGlassIcon />
									<span className='descriptor-text'>
										{durationText}
									</span>
								</div>
							</Conditional>
						</div>
					</Conditional>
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
				id={`time-list-item-${tourId}`}
				$isExperimentalCard={isExperimentalCard}
				$showScarcityBoostersTimeListItem={
					showScarcityBoostersTimeListItem
				}
				$showTimeslotLevelBooster={
					showTimeslotLevelLikelyToSelloutBooster ||
					shouldShowTicketsRemainingBooster
				}
				$usingScarcityBoosters={usingScarcityBoosters}
				$isScarcityBoosterWithSingleTimeSlotMode={
					isScarcityBoosterWithSingleTimeSlotMode || showNewTimeSlot
				}
				isSelectedOption={isSelectedOption}
				className={`${isHovered && !isActive ? 'hovered' : ''} ${
					singleTimeSlotMode ? 'single-time-slot-mode' : ''
				}`}
				ref={timeItemRef}
				$isLastItem={isLastItem}
				onClick={onDropDownItemSelect ? handleClick : undefined}
				$showNewTimeSlot={showNewTimeSlot}
				$preventMarginTop={preventMarginTop}
				$preventMarginBottom={preventMarginBottom}
			>
				<div className='time-availability'>
					<Conditional if={singleTimeSlotMode}>
						<LP className='single-time-slot'>
							{inventoryType !==
							INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
								? openCloseTime
									? intlAdapter.t('VPTLI_ENTER_INFO')
									: intlAdapter.t('AVAILABLE_ONLY_ON_TIME')
								: intlAdapter.t('AVAILABLE_ONLY_ON_TIME')}
						</LP>
					</Conditional>

					<Conditional if={timeSlot !== FLEXIBLE_START_TIME}>
						<LSpan
							data-qa-marker='timelistitem-slot'
							className={`time ${isActive ? 'active' : ''}`}
						>
							{getHumanReadableTime(timeSlot ?? undefined)}
						</LSpan>
					</Conditional>
				</div>
				<div className='slot-info'>
					<Conditional if={openCloseTime && !singleTimeSlotMode}>
						<SlotInfo>
							<span className='slot-info-text'>
								{openCloseTime}
							</span>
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
							<span className='slot-info-text'>
								{durationText}
							</span>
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
							showOriginalPriceAsPrimary={isCombo}
						/>
					</PriceBlock>
				</Conditional>
				<Conditional if={!usingScarcityBoosters}>
					{getBooster({ inventory })}
				</Conditional>

				<Conditional
					if={
						(showTimeslotLevelLikelyToSelloutBooster ||
							shouldShowTicketsRemainingBooster) &&
						!isSelectedOption &&
						usingScarcityBoosters &&
						!isScarcityBoosterWithSingleTimeSlotMode
					}
				>
					<TimeSlotLevelBooster
						boosterType={
							shouldShowTicketsRemainingBooster
								? SCARCITY_BOOSTER_TYPE.X_TICKETS_LEFT
								: SCARCITY_BOOSTER_TYPE.LIKELY_TO_SELL_OUT
						}
						ticketCount={
							shouldShowTicketsRemainingBooster
								? remaining
								: undefined
						}
						isActive={isActive}
					/>
				</Conditional>

				<Conditional
					if={
						isScarcityBoosterWithSingleTimeSlotMode &&
						hasSingleVariant &&
						isSingleVariantTgid &&
						(toursWithTopLevelXTicketsLeft[
							String(selectedTourId)
						] ||
							!toursWithTopLevelLikelyToSellOut.includes(
								String(selectedTourId),
							))
					}
				>
					<VariantLevelBooster
						boosterType={
							shouldShowTicketsRemainingBooster
								? SCARCITY_BOOSTER_TYPE.X_TICKETS_LEFT
								: SCARCITY_BOOSTER_TYPE.LIKELY_TO_SELL_OUT
						}
						ticketCount={
							shouldShowTicketsRemainingBooster
								? remaining
								: undefined
						}
						showIcon
					/>
				</Conditional>
			</TimeListWrapper>
		);
	},
);

TimeListItem.displayName = 'TimeListItem';

export default memo(TimeListItem);
