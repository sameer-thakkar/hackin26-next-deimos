/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';

import { CalendarSmall } from 'Assets/svg/checkout/Calendar';
import { Users } from 'Assets/svg/checkout/users';

import { getTourSlotDetails } from 'Utils/bookingFlowUtils';
import { getTotalGuestCount, getTourSelectionState } from 'Utils/bookingUtils';
import { getTour } from 'Utils/pricingUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';

import { CHECKOUT_DATE_TIME_DELIMITER } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { Heading, RowLayout, Text, TextSmall } from './style';

const Section = styled.section`
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding-bottom: 0.5rem;
	border-bottom: 1px dashed ${colors.GREY.F0};
`;

const SubSection = styled(Section)`
	padding-bottom: 0;
	border-bottom: revert;
	gap: 6px;
`;

const TourHeadingRow = styled(RowLayout)`
	padding: 0.25rem 0;
	padding-right: 0.25rem;
	background: linear-gradient(90deg, #fff 0%, #f8f8f8 10%);
	border-radius: 4px;
	align-items: center;
`;

const TourNumber = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	height: 0.75rem;
	width: 0.75rem;
	border-radius: 2px;
	font-size: 8.4px;
	font-style: normal;
	font-weight: 500;
	line-height: 9.6px;
	background-color: ${colors.GREY['44']};
	display: flex;
	align-items: center;
	justify-content: center;
	color: ${colors.WHITE};
	line-height: inherit;
`;

const TourDetails = ({
	tourId,
	pricing,
	booking,
	tourNumber,
}: {
	tourId: string;
	pricing: any;
	tourNumber: number;
	booking: any;
}) => {
	const tour = getTour(pricing, tourId);
	const selectionState = getTourSelectionState(booking, tourId);
	const tourName = getPrefixedTourName(tour);
	const tourSelectionDate = getTourSlotDetails(
		selectionState,
		CHECKOUT_DATE_TIME_DELIMITER,
	);
	const comboTourBooking = booking.comboSelections[tourId];
	const guestCount = getTotalGuestCount(comboTourBooking);

	return (
		<SubSection>
			<TourHeadingRow>
				<TourNumber>{tourNumber}</TourNumber>
				<Text>{tourName}</Text>
			</TourHeadingRow>
			<RowLayout>
				<CalendarSmall aria-label='date and time' />
				<TextSmall>{tourSelectionDate}</TextSmall>
			</RowLayout>
			<RowLayout>
				<Users aria-label='user selection' />
				<TextSmall>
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
							{`${guestCount} ${
								guestCount > 1
									? strings.CP_PERSON_TYPES.GENERAL.plural
									: strings.CP_PERSON_TYPES.GENERAL.singular
							}`}
						</>
					</RenderOneOf>
				</TextSmall>
			</RowLayout>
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

	return (
		<Section>
			<Heading>{tourName}</Heading>
			{tourIds?.map((tourId: string, idx: number) => (
				<TourDetails
					key={tourId}
					tourId={tourId}
					tourNumber={idx + 1}
					pricing={pricing}
					booking={booking}
				/>
			))}
		</Section>
	);
};
