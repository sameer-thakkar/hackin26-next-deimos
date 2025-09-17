import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';

import Conditional from 'Components/common/conditional';

import { ClockMin, HourGlass } from 'Assets/svg/selectScreen';

import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getDuration, getOpenCloseTime } from 'Utils/tourUtils';

import { INVENTORY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../common/localizedTags/localizedSpan';

const Boosters = styled.div`
	display: grid;
	row-gap: 0.5rem;
`;

const Booster = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	grid-column-gap: 0.375rem;
	justify-content: left;
	align-items: start;
	svg {
		height: 1rem;
		width: 1rem;
	}
`;

type Props = {
	tour: any;
	inventory?: any;
	className?: string;
	timezoneSuffix?: string;
};

const TourSchedule = ({
	tour,
	inventory,
	timezoneSuffix,
	className,
}: Props) => {
	if (!tour || !inventory?.length) return null;
	const { startTime, endTime, duration } = getSchedule(tour, inventory);
	const inventoryType = getInventoryType(tour);
	const showStartTimeInfo =
		inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION ||
		inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION;

	let openCloseTimeText;
	if (
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION ||
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION
	) {
		if (startTime && endTime) {
			openCloseTimeText = strings.formatString(
				strings.VPVS_OPERATING_HOURS,
				startTime,
				endTime,
			);
		} else if (startTime) {
			openCloseTimeText = strings.formatString(
				strings.OPENS_AT,
				startTime,
			);
		} else if (endTime) {
			openCloseTimeText = strings.formatString(
				strings.VPVS_CLOSES_AT,
				endTime,
			);
		}
	} else {
		openCloseTimeText = getOpenCloseTime(startTime, endTime, inventoryType);
	}

	return (
		<Boosters className={` ${className || ''} boosters-list`}>
			<Conditional if={showStartTimeInfo}>
				<Booster>
					<ClockMin className='min-clock' />
					<TextBlock
						className='block booster-text'
						color={colors.GREY_DS.G3}
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
					>
						{inventoryType ===
						INVENTORY_TYPE.FIXED_START_FIXED_DURATION
							? // @ts-ignore-next-line to be fixed by code owners
							  strings.formatString(strings.STARTS_AT, startTime)
							: // @ts-ignore-next-line to be fixed by code owners
							  strings.formatString(strings.OPENS_AT, startTime)}
					</TextBlock>
				</Booster>
			</Conditional>
			{inventoryType ===
			INVENTORY_TYPE.FIXED_START_FIXED_DURATION ? null : (
				<Booster>
					<ClockMin className='min-clock' />
					<TextBlock
						className='block booster-text'
						color={colors.GREY_DS.G3}
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
					>
						{openCloseTimeText}
						<Conditional if={timezoneSuffix}>
							<LSpan className='block timezone-suffix'>
								{timezoneSuffix}
							</LSpan>
						</Conditional>
					</TextBlock>
				</Booster>
			)}
			{inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION ||
			inventoryType ===
				INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION ? null : (
				<Booster>
					<HourGlass className='hour-glass' />
					<TextBlock
						className='block booster-text'
						color={colors.GREY_DS.G3}
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
					>
						{getDuration(duration, inventoryType)}
					</TextBlock>
				</Booster>
			)}
		</Boosters>
	);
};

export default TourSchedule;
