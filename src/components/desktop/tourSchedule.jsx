import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { TextBlock } from '@headout/aer';
import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getDuration, getOpenCloseTime } from 'Utils/tourUtils';
import { INVENTORY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import { ClockMin, HourGlass } from 'Assets/svg/selectScreen';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import Conditional from 'Components/common/conditional';

const Boosters = styled.div`
	display: grid;
	row-gap: 0.8rem;
`;

const Booster = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	grid-column-gap: 0.6rem;
	justify-content: left;
	align-items: start;
	svg {
		height: 1.6rem;
		width: 1.6rem;
	}
`;

const TourSchedule = ({ tour, inventory, timezoneSuffix, className }) => {
	if (tour.length <= 0 || !inventory || inventory.length <= 0) return null;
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
							? strings.formatString(strings.STARTS_AT, startTime)
							: strings.formatString(strings.OPENS_AT, startTime)}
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
						<LSpan className='block timezone-suffix'>
							{timezoneSuffix}
						</LSpan>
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

TourSchedule.propTypes = {
	tour: PropTypes.object.isRequired,
	inventory: PropTypes.object,
	className: PropTypes.string,
	timezoneSuffix: PropTypes.string,
};

export default TourSchedule;
