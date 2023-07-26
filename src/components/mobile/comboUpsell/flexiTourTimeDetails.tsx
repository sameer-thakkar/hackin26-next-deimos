import React from 'react';

import Conditional from 'Components/common/conditional';

import { HourGlassSvg, TimeIconSvg } from 'Assets/svg/mobile/bookingPage';

import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getTour } from 'Utils/pricingUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { INVENTORY_DURATION_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { FlexiTimeDetailsWrapper, TourInfo } from './styles';

const ICON_DIMENSIONS = {
	width: '12',
	height: '12',
};

const FlexiTourTimeDetails = ({
	pricing,
	selectedDate,
	upsellProductTourId,
	defaultSelectedDate,
}: {
	pricing: any;
	selectedDate: string;
	upsellProductTourId: number;
	defaultSelectedDate: string;
}) => {
	const { inventoryMapByTourDate } = pricing;
	const inventory =
		inventoryMapByTourDate?.[upsellProductTourId]?.[
			selectedDate || defaultSelectedDate
		]?.[0];
	const tour = getTour(pricing, upsellProductTourId);

	if (!inventory || !tour) return null;

	const { startTime, endTime, duration } = getSchedule(tour, inventory);
	const inventoryType = getInventoryType(tour);
	const openCloseTime = getOpenCloseTime(startTime, endTime, inventoryType);

	return (
		<FlexiTimeDetailsWrapper>
			<Conditional if={openCloseTime}>
				<TourInfo>
					<TimeIconSvg
						height={ICON_DIMENSIONS.height}
						width={ICON_DIMENSIONS.width}
						fill={colors.PEACHY_ORANGE}
					/>
					<span className='tour-info-text'>{openCloseTime}</span>
				</TourInfo>
			</Conditional>

			<Conditional
				if={
					duration &&
					inventoryType?.endsWith(
						INVENTORY_DURATION_TYPE.FIXED_DURATION,
					)
				}
			>
				<TourInfo>
					<HourGlassSvg
						height={12}
						width={12}
						fill={colors.PEACHY_ORANGE}
					/>
					<span className='tour-info-text'>
						{strings.formatString(strings.VPVD_FIXED, duration)}
					</span>
				</TourInfo>
			</Conditional>
		</FlexiTimeDetailsWrapper>
	);
};

export default FlexiTourTimeDetails;
