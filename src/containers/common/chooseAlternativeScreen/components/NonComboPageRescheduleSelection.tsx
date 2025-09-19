import React, { memo } from 'react';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import { Box, Text } from '@headout/eevee';

import DesktopTimeList from 'Containers/desktop/TimeList/timeList';
import MobileTimeList from 'Containers/mobile/timeList';

import Conditional from 'Components/common/conditional';
import DateList from 'Components/common/dateListWrapper';

import PlatformUtils from 'Utils/platformUtils';
import { doesTourHaveSingleTimeSlot } from 'Utils/pricingUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { Section, SingleTourTimeList, styles } from '../styles';

import { CurrentBookingStrip } from './CurrentBookingStrip';

const isMobile = !PlatformUtils.isDesktop();

export const NonComboPageRescheduleSelection = memo(
	({
		inventoryData,
		lang,
		booking,
		sortedInventoryDatesByTour,
		inventoryMapByTourDate,
		originalDate,
		originalTime,
		id,
	}: any) => {
		const { selectedTourId: tourId } = booking;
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
						{isMobile ? (
							<Text textStyle='heading.small'>
								{isSingleTime && isSingleDate
									? strings.VP_TITLE_DATE
									: strings.RESCHEDULE_PAGE
											.SELECT_REVISED_DATE}
							</Text>
						) : (
							<TextBlock
								as='div'
								color={colors.GREY_DS.G2}
								className='block'
								typeSetLabel={TYPE_LABELS.HEADING_REGULAR}
							>
								{isSingleTime && isSingleDate
									? strings.VP_TITLE_DATE
									: strings.RESCHEDULE_PAGE
											.SELECT_REVISED_DATE}
							</TextBlock>
						)}
						<DateList
							inventoryData={inventoryData}
							id={id}
							lang={lang}
							isAltFlow
						/>
					</Section>

					<Conditional if={!(isSingleDate && isSingleTime)}>
						{isMobile ? (
							<SingleTourTimeList>
								<Text textStyle='heading.small'>
									{!isSingleTime && !isSingleDate
										? strings.RESCHEDULE_PAGE
												.SELECT_REVISED_TIME
										: null}
								</Text>
								<MobileTimeList id={id} tourId={tourId} />
							</SingleTourTimeList>
						) : (
							<Section>
								<DesktopTimeList
									id={id}
									tourId={tourId}
									isMultiVariantSingleAvailability={false}
									disableScroll
									customLabel={
										strings.RESCHEDULE_PAGE
											.SELECT_REVISED_TIME
									}
								/>
							</Section>
						)}
					</Conditional>
				</Box>
			</>
		);
	},
);

NonComboPageRescheduleSelection.displayName = 'NonComboPageRescheduleSelection';
