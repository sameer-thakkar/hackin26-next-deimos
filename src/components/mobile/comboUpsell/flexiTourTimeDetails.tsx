import React from 'react';

import { Icon } from '@headout/eevee';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Hourglass from '@headout/onix/web/ui/stroke/Hourglass';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getTour } from 'Utils/pricingUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { INVENTORY_DURATION_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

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
					<Icon
						svg={Clock}
						height={ICON_DIMENSIONS.height}
						width={ICON_DIMENSIONS.width}
						className={css({
							color: 'core.peachyorange.800',
						})}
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
					<Icon
						svg={Hourglass}
						height={12}
						width={12}
						className={css({
							color: 'core.peachyorange.800',
						})}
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
