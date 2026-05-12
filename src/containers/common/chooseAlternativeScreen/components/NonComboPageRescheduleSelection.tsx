import React, { memo } from 'react';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import { Box, Text } from '@headout/eevee';

import type { TrackDateChangeFuncArgs } from 'Containers/common/horizontalDateList';
import DesktopTimeList, {
	type TrackTimeChangeDesktopFuncProps,
} from 'Containers/desktop/TimeList/timeList';
import MobileTimeList, {
	type TrackTimeChangeFuncProps,
} from 'Containers/mobile/timeList';

import Conditional from 'Components/common/conditional';
import DateList from 'Components/common/dateListWrapper';

import PlatformUtils from 'Utils/platformUtils';
import { doesTourHaveSingleTimeSlot } from 'Utils/pricingUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { useHandleBNPLReschedule } from '../hooks/useHandleBNPLReschedule';
import { Section, SingleTourTimeList, styles } from '../styles';
import { trackDateChange, trackTimeChange } from '../utils';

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
		const intl = useIntlAdapter();
		useHandleBNPLReschedule({ booking, inventoryData, id });

		const { selectedTourId: tourId } = booking;
		const isSingleDate = sortedInventoryDatesByTour?.[tourId]?.length === 1;
		const isSingleTime = doesTourHaveSingleTimeSlot(
			inventoryMapByTourDate,
			tourId,
		);
		const bnplAmount = booking?.itineraryDetails?.bnpl?.amount;
		const bnplOriginalPrice = bnplAmount?.value;
		const bnplOriginalCurrency = bnplAmount?.currencyCode;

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
									? intl.t('VP_TITLE_DATE')
									: intl.t(
											'RESCHEDULE_PAGE.SELECT_REVISED_DATE',
									  )}
							</Text>
						) : (
							<TextBlock
								as='div'
								color={colors.GREY_DS.G2}
								className='block'
								typeSetLabel={TYPE_LABELS.HEADING_REGULAR}
							>
								{isSingleTime && isSingleDate
									? intl.t('VP_TITLE_DATE')
									: intl.t(
											'RESCHEDULE_PAGE.SELECT_REVISED_DATE',
									  )}
							</TextBlock>
						)}
						<DateList
							inventoryData={inventoryData}
							id={id}
							lang={lang}
							isAltFlow
							trackDateChangeFunc={(
								args: TrackDateChangeFuncArgs,
							) =>
								trackDateChange({
									...args,
									originalPrice: bnplOriginalPrice,
									originalCurrency: bnplOriginalCurrency,
								})
							}
						/>
					</Section>

					<Conditional if={!(isSingleDate && isSingleTime)}>
						{isMobile ? (
							<SingleTourTimeList>
								<Text textStyle='heading.small'>
									{!isSingleTime && !isSingleDate
										? intl.t(
												'RESCHEDULE_PAGE.SELECT_REVISED_TIME',
										  )
										: null}
								</Text>
								<MobileTimeList
									id={id}
									tourId={tourId}
									trackTimeChangeFunc={(
										args: TrackTimeChangeFuncProps,
									) =>
										trackTimeChange({
											...args,
											originalPrice: bnplOriginalPrice,
											originalCurrency:
												bnplOriginalCurrency,
										})
									}
								/>
							</SingleTourTimeList>
						) : (
							<Section>
								<DesktopTimeList
									id={id}
									tourId={tourId}
									isMultiVariantSingleAvailability={false}
									disableScroll
									customLabel={intl.t(
										'RESCHEDULE_PAGE.SELECT_REVISED_TIME',
									)}
									trackTimeChangeFunc={(
										args: TrackTimeChangeDesktopFuncProps,
									) =>
										trackTimeChange({
											...args,
											originalPrice: bnplOriginalPrice,
											originalCurrency:
												bnplOriginalCurrency,
										})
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
