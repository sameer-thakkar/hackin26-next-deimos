import React, { memo } from 'react';

import { Box, Text } from '@headout/eevee';

import TimeListWrapper from 'Containers/common/tourTimeList';

import Conditional from 'Components/common/conditional';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';

import { doesTourHaveSingleTimeSlot } from 'Utils/pricingUtils';

import { strings } from 'Constants/strings';

import { Section, styles } from '../styles';
import { findTourEntry } from '../utils';

import { CurrentBookingStrip } from './CurrentBookingStrip';

export const ComboPageRescheduleSelection = memo(
	({
		sortedInventoryDatesByTour,
		inventoryMapByTourDate,
		originalDate,
		originalTime,
		id,
		pricing,
		comboSelections,
		bookingId,
	}: any) => {
		const [tourId] = findTourEntry(comboSelections, bookingId);
		if (!tourId) return null;
		const isSingleDate = sortedInventoryDatesByTour?.[tourId]?.length === 1;
		const isSingleTime = doesTourHaveSingleTimeSlot(
			inventoryMapByTourDate,
			tourId,
		);

		return (
			<>
				<CurrentBookingStrip
					originalDate={originalDate}
					originalTime={originalTime}
				/>
				<Box className={styles.container}>
					<Section>
						<Text className={styles.sectionHeading}>
							{isSingleTime && isSingleDate
								? strings.VP_TITLE_DATE
								: strings.RESCHEDULE_PAGE.SELECT_REVISED_DATE}
						</Text>
						<TourDateListWrapper
							id={id}
							tourId={Number(tourId)}
							pricing={pricing}
						/>
					</Section>

					<Conditional if={!(isSingleDate && isSingleTime)}>
						<TimeListWrapper
							id={id}
							tourId={Number(tourId)}
							customLabel={
								strings.RESCHEDULE_PAGE.SELECT_REVISED_TIME
							}
						/>
					</Conditional>
				</Box>
			</>
		);
	},
);
