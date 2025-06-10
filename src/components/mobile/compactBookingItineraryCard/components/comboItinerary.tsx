import { useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Icon, Text as EeveeText } from '@headout/eevee';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Users from '@headout/onix/web/ui/stroke/Users';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { DateCard } from 'Components/common/dateCard';
import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';

import { isFlexiStart } from 'Utils/bookingFlowUtils';
import {
	getPeopleDisplayDescription,
	getTotalGuestCount,
	getTourSelectionState,
	shouldTriggerDateAnimation,
} from 'Utils/bookingUtils';
import {
	formatTime,
	formatTimeSuffix,
	getDateDayAndMonth,
	getHumanReadableTime,
} from 'Utils/dateUtils';
import { getTour } from 'Utils/pricingUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';

import { strings } from 'Constants/strings';

import { Heading, RowLayout, Text } from './style';

const Section = styled.section`
	display: flex;
	flex-direction: column;
	gap: 12px;
	padding-bottom: 0.75rem;
`;

const SubSection = styled(Section)`
	padding-bottom: 0;
	border-bottom: revert;
	flex-direction: row;
	align-items: flex-start;

	& > div:last-child {
		display: flex;
		flex-direction: column;
		gap: 8px;
		flex-grow: 1;
	}
`;

const TourHeadingRow = styled(RowLayout)`
	padding: 0.25rem 0;
	padding-right: 0.25rem;
	padding-bottom: 0.125rem;
	background: linear-gradient(90deg, #fff 0%, #f8f8f8 10%);
	border-radius: 4px;
	align-items: center;
`;

const iconClass = css({
	alignSelf: 'flex-start',
	marginTop: '2px',
});

const TourDetails = ({
	tourId,
	pricing,
	booking,
	shouldTriggerDateAnimation,
}: {
	tourId: string;
	pricing: any;
	booking: any;
	shouldTriggerDateAnimation: boolean;
}) => {
	const tour = getTour(pricing, tourId);
	const selectionState = getTourSelectionState(booking, tourId);
	const tourName = getPrefixedTourName(tour);

	const { selectedTourDate, selectedTourTime } = selectionState;

	const { date, month, day } = getDateDayAndMonth(selectedTourDate);
	const isFlexiTimeTour = isFlexiStart(tour);

	const { inventoryMapByTourDate } = pricing;
	const inventoryTimeSlots =
		inventoryMapByTourDate?.[tour.id]?.[selectedTourDate];

	const { startTime, endTime } =
		inventoryTimeSlots?.length > 0 && inventoryTimeSlots[0];
	const formattedStartTime = getHumanReadableTime(startTime);
	const formattedEndTime = getHumanReadableTime(endTime);

	const time = isFlexiTimeTour
		? `${formattedStartTime} - ${formattedEndTime}`
		: formatTimeSuffix(formatTime(selectedTourTime));

	const firstAvailableTourDate =
		pricing?.sortedInventoryDatesByTour?.[tourId]?.[0];
	const isFirstAvailableDateSelected =
		firstAvailableTourDate === selectedTourDate;

	const comboTourBooking = booking.comboSelections[tourId];
	const guestCount = getTotalGuestCount(comboTourBooking);
	const paxDescription = getPeopleDisplayDescription(
		booking,
		pricing,
		tourId,
	);

	return (
		<SubSection>
			<DateCard
				date={date}
				month={month}
				day={day}
				triggerAnimation={
					isFirstAvailableDateSelected || shouldTriggerDateAnimation
				}
			/>
			<div>
				<TourHeadingRow>
					<Text
						className={css({
							textStyle: 'ui.label.regular.heavy !important',
						})}
					>
						{tourName}
					</Text>
				</TourHeadingRow>
				<Conditional if={time}>
					<RowLayout>
						<Icon svg={Clock} width={16} className={iconClass} />
						<EeveeText
							textStyle='ui.label.regular'
							color='core.grey.800'
						>
							{time}
						</EeveeText>
					</RowLayout>
				</Conditional>
				<RowLayout>
					<Icon
						svg={Users}
						width={16}
						aria-label='user selection'
						className={iconClass}
					/>
					<EeveeText
						textStyle='ui.label.regular'
						color='core.grey.800'
					>
						<RenderOneOf
							positionalConditions={[
								comboTourBooking?.tourGroupSize,
								true,
							]}
						>
							<>
								{strings.formatString(
									strings.GROUP_OF,
									guestCount ?? 0,
								)}
							</>
							<>
								<RenderOneOf
									positionalConditions={[!!paxDescription]}
								>
									<>{paxDescription}</>
									<>
										{`${guestCount} ${
											guestCount > 1
												? strings.CP_PERSON_TYPES
														.GENERAL.plural
												: strings.CP_PERSON_TYPES
														.GENERAL.singular
										}`}
									</>
								</RenderOneOf>
							</>
						</RenderOneOf>
					</EeveeText>
				</RowLayout>
			</div>
		</SubSection>
	);
};

export const ComboItinerary = ({
	tourName,
	id,
}: {
	tourName: string;
	id: string;
}) => {
	const { pricing, booking } = useBookingCardCheckoutContext({ id });
	const { tourIds } = pricing;

	const triggerDateAnimation = useMemo(
		() => shouldTriggerDateAnimation(pricing, booking, tourIds),
		[pricing, booking, tourIds],
	);

	return (
		<Section>
			<Heading>{tourName}</Heading>
			{tourIds?.map((tourId: string) => (
				<TourDetails
					key={tourId}
					tourId={tourId}
					pricing={pricing}
					booking={booking}
					shouldTriggerDateAnimation={triggerDateAnimation}
				/>
			))}
		</Section>
	);
};
