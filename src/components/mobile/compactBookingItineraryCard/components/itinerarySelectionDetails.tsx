import { useCallback } from 'react';

import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import { getShowPartTimeString } from 'Components/common/customHarryPotter';
import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';

import { CalendarSmall } from 'Assets/svg/checkout/Calendar';
import { Clock } from 'Assets/svg/checkout/clock';
import { DestinationSmall } from 'Assets/svg/checkout/Destination';
import { LanguageIcon } from 'Assets/svg/checkout/Language';
import { ValidtityTimer } from 'Assets/svg/checkout/timer';
import { Users } from 'Assets/svg/checkout/users';
import { FilterPropertySvg } from 'Assets/svg/filterPropertyIcon';

import { getSelectSlotDateTime, getTotalGuestCount } from 'Utils/bookingUtils';
import { getTicketValidityByTourId } from 'Utils/checkoutMetadata';
import { getCurrentDateInTimezone } from 'Utils/dateUtils';
import {
	getFormattedValidUntilDate,
	getPropertyValueLocalisation,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';

import {
	CHECKOUT_DATE_TIME_DELIMITER,
	HARRY_POTTER_CURSED_CHILD_TGID,
	VALIDITY_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	RowLayout,
	SeatContainer,
	SeatLayout,
	Text,
	TextWithSeat,
} from './style';

export const ItinerarySelectionDetails = ({
	id,
	seatNumbers,
	showTimeSection = true,
	stackedSeatsLayout,
	viewOnSwipesheet = false,
}: {
	id: string;
	seatNumbers?: string[];
	showTimeSection?: boolean;
	stackedSeatsLayout?: boolean;
	viewOnSwipesheet?: boolean;
}) => {
	const {
		booking,
		checkoutMetadata,
		experienceTimeZone,
		getBookingCardInfo,
		getTicketValidityForOpenDated,
		isOpenDated,
		lang = 'en',
		pricing,
		product,
		isAddOnFlow,
	} = useBookingCardCheckoutContext({ seatNumbers, id });

	const { tourFilters, ticketDescription } = getBookingCardInfo(true);
	const { date, time } = getSelectSlotDateTime(
		booking,
		pricing,
		lang as string,
	);
	const isMultiPartShow =
		product?.id === Number(HARRY_POTTER_CURSED_CHILD_TGID);

	const showSlotDescriptionTime =
		time && !isMultiPartShow && !viewOnSwipesheet && showTimeSection;
	const showExpandedTime =
		((viewOnSwipesheet && time) || isMultiPartShow) && showTimeSection;

	const slotDescription = (
		<>
			<span data-qa-marker='it-tour-date'>{date}</span>
			<Conditional if={showSlotDescriptionTime}>
				<span data-qa-marker='it-tour-time'>{` ${CHECKOUT_DATE_TIME_DELIMITER} ${time}`}</span>
			</Conditional>
		</>
	);

	const guestCount = getTotalGuestCount(booking);
	const isSeatNameAndNumber = Array.isArray(ticketDescription);

	const ticketValidity = getTicketValidityByTourId({
		checkoutMetadata,
		tourId: booking?.selectedTourId,
	});
	const { ticketValidityType: validityType } = ticketValidity;
	const getTicketValidityDescription = () =>
		strings.formatString(
			strings.VALIDITY.VALID_UNTIL,
			getFormattedValidUntilDate({
				ticketValidity,
				creationDateTime: getCurrentDateInTimezone(experienceTimeZone),
			}),
		);

	const getFiltersDisplayLabel = useCallback(
		() =>
			tourFilters
				?.map((lang: string) =>
					getPropertyValueLocalisation({
						product,
						propertyValueLabel: lang,
					}),
				)
				.join(', '),
		[product, tourFilters],
	);

	return (
		<>
			<Conditional if={!booking.instantCheckout}>
				<RowLayout>
					<CalendarSmall aria-label='date and time' />
					<Text>
						{isOpenDated && !isAddOnFlow
							? `${
									strings.BOOK_NOW_GO_LATER_BANNER.DESCRIPTION
										.TRAVEL_BEFORE
							  } ${getTicketValidityForOpenDated()}`
							: slotDescription}
					</Text>
				</RowLayout>
				<Conditional if={showExpandedTime}>
					<RowLayout>
						<Clock />
						<Text data-qa-marker='ot-tour-date'>
							{isMultiPartShow
								? getShowPartTimeString(booking?.selectedTime)
								: time}
						</Text>
					</RowLayout>
				</Conditional>
			</Conditional>
			<Conditional if={!viewOnSwipesheet}>
				<RowLayout>
					<Users aria-label='user selection' />
					<Text data-qa-marker='it-tour-guest'>
						<RenderOneOf
							positionalConditions={[booking?.groupSize, true]}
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
										: strings.CP_PERSON_TYPES.GENERAL
												.singular
								}`}
							</>
						</RenderOneOf>
					</Text>
				</RowLayout>
			</Conditional>
			<Conditional
				if={
					tourFilters &&
					tourFilters?.length &&
					(isFilterPropertiesFlow(product) ||
						isGuidedTourFlow(product))
				}
			>
				<RowLayout>
					<RenderOneOf
						positionalConditions={[
							isGuidedTourFlow(product),
							isFilterPropertiesFlow(product),
						]}
					>
						<LanguageIcon />
						<FilterPropertySvg
							width={16}
							height={16}
							isMweb
							aria-label='property preference'
							stroke={COLORS.GRAY.G3}
						/>
					</RenderOneOf>
					<Text $allowOverflow>{getFiltersDisplayLabel()}</Text>
				</RowLayout>
			</Conditional>

			<Conditional
				if={
					isSeatNameAndNumber
						? ticketDescription.length > 0
						: !!ticketDescription
				}
			>
				<RowLayout>
					<DestinationSmall aria-label='tour preference' />
					{isSeatNameAndNumber ? (
						<SeatLayout $stacked={stackedSeatsLayout}>
							{ticketDescription.map(
								(
									[seatName, seatNumber]: [
										seatName: string,
										seatNumber: string,
									],
									index: number,
								) => (
									<SeatContainer
										$hasMargin={
											index !==
											ticketDescription.length - 1
										}
										key={seatNumber}
									>
										<TextWithSeat>{seatName}</TextWithSeat>
										<TextWithSeat $seatNumber>
											{seatNumber}
										</TextWithSeat>
										<Conditional
											if={
												!stackedSeatsLayout &&
												index !==
													ticketDescription.length - 1
											}
										>
											<TextWithSeat>
												<span className='delimiter'>
													{` ${CHECKOUT_DATE_TIME_DELIMITER}`}
												</span>
											</TextWithSeat>
										</Conditional>
									</SeatContainer>
								),
							)}
						</SeatLayout>
					) : (
						<Text $allowOverflow data-qa-marker='it-tour-name'>
							{ticketDescription}
						</Text>
					)}
				</RowLayout>
			</Conditional>
			<Conditional
				if={
					!isOpenDated &&
					(validityType === VALIDITY_TYPES.UNTIL_DATE ||
						validityType ===
							VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE)
				}
			>
				<RowLayout>
					<ValidtityTimer />
					<Text $allowOverflow>{getTicketValidityDescription()}</Text>
				</RowLayout>
			</Conditional>
		</>
	);
};
