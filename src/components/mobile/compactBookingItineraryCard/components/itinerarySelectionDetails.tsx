import { useCallback } from 'react';

import { Icon } from '@headout/eevee';
import SvgDirectionalArrowTopRight from '@headout/onix/web/ui/arrow/stroke/DirectionalArrowTopRight';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Chatbox from '@headout/onix/web/ui/stroke/Chatbox';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Grid from '@headout/onix/web/ui/stroke/Grid';
import Location from '@headout/onix/web/ui/stroke/Location';
import Ticket from '@headout/onix/web/ui/stroke/Ticket';
import TicketTime from '@headout/onix/web/ui/stroke/TicketTime';
import Users from '@headout/onix/web/ui/stroke/Users';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { getShowPartTimeString } from 'Components/common/customHarryPotter';
import RenderOneOf from 'Components/common/renderOneOf';
import { getAddressLine } from 'Components/common/variantCard/utils';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';

import { useAppSelector } from 'Hooks/useAppSelector';
import type { TServicePoint } from 'Hooks/useVariantDescriptors';
import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import { trackEvent } from 'Utils/analytics';
import {
	getPeopleDisplayDescription,
	getSelectSlotDateTime,
	getTotalGuestCount,
} from 'Utils/bookingUtils';
import { getTicketValidityByTourId } from 'Utils/checkoutMetadata';
import { getCurrentDateInTimezone } from 'Utils/dateUtils';
import {
	getFormattedValidUntilDate,
	getPropertyValueLocalisation,
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CHECKOUT_DATE_TIME_DELIMITER,
	HARRY_POTTER_CURSED_CHILD_TGID,
	VALIDITY_TYPES,
} from 'Constants/constants';

import {
	RowLayout,
	SeatContainer,
	SeatLayout,
	Text,
	TextWithSeat,
} from './style';

const iconAlignment = css({
	alignSelf: 'flex-start !important',
	marginTop: '3px',
});

const ITINERARY_ICON_DIM = 16;

export const ItinerarySelectionDetails = ({
	id,
	seatNumbers,
	showTimeSection = true,
	stackedSeatsLayout,
	viewOnSwipesheet = false,
	showDateSection = true,
	isPayNowPage = false,
}: {
	id: string;
	seatNumbers?: string[];
	showTimeSection?: boolean;
	stackedSeatsLayout?: boolean;
	viewOnSwipesheet?: boolean;
	showDateSection?: boolean;
	isPayNowPage?: boolean;
}) => {
	const intl = useIntlAdapter();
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
	const paxTypes = useAppSelector(getAllPaxTypes);
	const hasSingleVariant = !hasMultipleAvailableVariants(product);
	const { tourFilters, ticketDescription } = getBookingCardInfo(true);
	const description =
		hasSingleVariant && !ticketDescription
			? product?.name
			: ticketDescription;

	const { date, time } = getSelectSlotDateTime({
		booking,
		pricing,
		lang: lang as string,
		useItineraryDetails: isPayNowPage,
	});
	const isMultiPartShow =
		product?.id === Number(HARRY_POTTER_CURSED_CHILD_TGID);

	const showExpandedTime =
		(time || isMultiPartShow) && showTimeSection && !isOpenDated;

	const guestCount = getTotalGuestCount(booking);

	const paxDescription = getPeopleDisplayDescription({
		booking,
		pricing,
		paxTypes,
	});
	const isSeatNameAndNumber = Array.isArray(description);

	const ticketValidity = getTicketValidityByTourId({
		checkoutMetadata,
		tourId: booking?.selectedTourId,
	});
	const { ticketValidityType: validityType } = ticketValidity;
	const getTicketValidityDescription = useCallback(
		() =>
			intl.formatMessage(
				'VALIDITY.VALID_UNTIL',
				getFormattedValidUntilDate({
					ticketValidity,
					creationDateTime:
						getCurrentDateInTimezone(experienceTimeZone),
				}),
			),
		[ticketValidity, experienceTimeZone, intl],
	);

	const { servicePoints, showMeetingPointDescriptor } = useVariantDescriptors(
		{
			tourId: booking?.selectedTourId,
			time: booking?.selectedTime,
		},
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

	const dateAndTimeSection = useCallback(
		() => (
			<Conditional if={!booking.instantCheckout}>
				<Conditional if={showDateSection}>
					<RowLayout>
						<Icon
							svg={Calendar}
							width={ITINERARY_ICON_DIM}
							aria-label='date and time'
							className={iconAlignment}
						/>
						<Text>
							{isOpenDated && !isAddOnFlow ? (
								`${intl.t(
									'BOOK_NOW_GO_LATER_BANNER.DESCRIPTION.TRAVEL_BEFORE',
								)} ${getTicketValidityForOpenDated()}`
							) : (
								<span data-qa-marker='it-tour-date'>
									{date}
								</span>
							)}
						</Text>
					</RowLayout>
				</Conditional>
				<Conditional if={showExpandedTime}>
					<RowLayout>
						<Icon
							svg={Clock}
							width={ITINERARY_ICON_DIM}
							className={iconAlignment}
						/>
						<Text
							$allowOverflow={viewOnSwipesheet}
							data-qa-marker='ot-tour-date'
						>
							{isMultiPartShow
								? getShowPartTimeString(
										booking?.selectedTime,
										intl.t,
								  )
								: time}
						</Text>
					</RowLayout>
				</Conditional>
			</Conditional>
		),
		[
			booking?.instantCheckout,
			booking?.selectedTime,
			showDateSection,
			isOpenDated,
			isAddOnFlow,
			getTicketValidityForOpenDated,
			date,
			showExpandedTime,
			viewOnSwipesheet,
			isMultiPartShow,
			time,
			intl,
		],
	)();

	const paxSection = useCallback(
		() => (
			<Conditional
				if={viewOnSwipesheet && !isSeatNameAndNumber && !isPayNowPage}
			>
				<RowLayout>
					<Icon
						svg={Users}
						width={ITINERARY_ICON_DIM}
						aria-label='user selection'
						className={iconAlignment}
					/>
					<Text data-qa-marker='it-tour-guest' $allowOverflow>
						<RenderOneOf
							positionalConditions={[booking?.groupSize, true]}
						>
							<>
								{intl.formatMessage(
									'GROUP_OF',
									guestCount ?? 0,
								)}
							</>
							<>{paxDescription}</>
						</RenderOneOf>
					</Text>
				</RowLayout>
			</Conditional>
		),
		[booking.groupSize, paxDescription, guestCount, viewOnSwipesheet, intl],
	)();

	const tourFiltersOrGuidedTourSection = useCallback(
		() => (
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
						<Icon
							svg={Chatbox}
							width={ITINERARY_ICON_DIM}
							className={iconAlignment}
						/>
						<Icon
							svg={Grid}
							width={ITINERARY_ICON_DIM}
							aria-label='property preference'
							className={iconAlignment}
						/>
					</RenderOneOf>
					<Text $allowOverflow={viewOnSwipesheet}>
						{getFiltersDisplayLabel()}
					</Text>
				</RowLayout>
			</Conditional>
		),
		[tourFilters, product, viewOnSwipesheet, getFiltersDisplayLabel],
	)();

	const servicePointSection = useCallback(
		() => (
			<Conditional
				if={
					showMeetingPointDescriptor &&
					servicePoints &&
					servicePoints?.length &&
					servicePoints?.[0]?.googleMapLink
				}
			>
				<RowLayout>
					<Icon
						width={ITINERARY_ICON_DIM}
						svg={Location}
						className={iconAlignment}
					/>
					<Text
						$overflowWithLineClamp={viewOnSwipesheet}
						$lineClamp={viewOnSwipesheet ? 2 : undefined}
					>
						{
							<span
								className={css({
									textStyle: 'ui.label.medium.heavy',
									color: 'semantic.text.grey.2',
								})}
							>
								{intl.t('MEET_AT')}
							</span>
						}{' '}
						{getAddressLine(servicePoints?.[0] as TServicePoint)}
					</Text>
					<Conditional if={viewOnSwipesheet}>
						<Icon
							svg={SvgDirectionalArrowTopRight}
							width={16}
							height={16}
							role='button'
							aria-label='Open in Google Maps'
							onClick={() => {
								trackEvent({
									eventName: 'Meeting Point Clicked',
									meetingPoint: description,
									[ANALYTICS_PROPERTIES.LINK]:
										servicePoints?.[0]?.googleMapLink,
									[ANALYTICS_PROPERTIES.PLACEMENT]:
										'Itinerary card button',
								});
								window.open(
									servicePoints?.[0]?.googleMapLink as string,
									'_blank',
								);
							}}
							color='semantic.icon.grey.1'
							className={iconAlignment}
						/>
					</Conditional>
				</RowLayout>
			</Conditional>
		),
		[servicePoints, intl],
	)();

	const selectionDetailsSection = useCallback(
		() => (
			<Conditional
				if={
					isSeatNameAndNumber ? description.length > 0 : !!description
				}
			>
				<RowLayout>
					<Icon
						svg={Ticket}
						width={ITINERARY_ICON_DIM}
						aria-label='tour preference'
						className={iconAlignment}
					/>
					{isSeatNameAndNumber ? (
						<SeatLayout $stacked={stackedSeatsLayout}>
							{description.map(
								(
									[seatName, seatNumber]: [
										seatName: string,
										seatNumber: string,
									],
									index: number,
								) => (
									<SeatContainer
										$hasMargin={
											index !== description.length - 1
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
												index !== description.length - 1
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
						<Text
							$allowOverflow={viewOnSwipesheet}
							data-qa-marker='it-tour-name'
						>
							{description}
						</Text>
					)}
				</RowLayout>
			</Conditional>
		),
		[
			isSeatNameAndNumber,
			description,
			viewOnSwipesheet,
			stackedSeatsLayout,
		],
	)();

	const ticketValiditySection = useCallback(
		() => (
			<Conditional
				if={
					!isOpenDated &&
					(validityType === VALIDITY_TYPES.UNTIL_DATE ||
						validityType ===
							VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE)
				}
			>
				<RowLayout>
					<Icon
						width={ITINERARY_ICON_DIM}
						svg={TicketTime}
						className={cx(
							css({
								color: 'semantic.text.grey.3',
							}),
							iconAlignment,
						)}
					/>
					<Text $allowOverflow={viewOnSwipesheet}>
						{getTicketValidityDescription()}
					</Text>
				</RowLayout>
			</Conditional>
		),
		[
			getTicketValidityDescription,
			isOpenDated,
			validityType,
			viewOnSwipesheet,
		],
	)();

	if (!showDateSection) {
		return (
			<>
				{tourFiltersOrGuidedTourSection}
				{selectionDetailsSection}
				{dateAndTimeSection}
				{paxSection}
				{servicePointSection}
				{ticketValiditySection}
			</>
		);
	}

	return (
		<>
			{dateAndTimeSection}
			{paxSection}
			{tourFiltersOrGuidedTourSection}
			{selectionDetailsSection}
			{servicePointSection}
			{ticketValiditySection}
		</>
	);
};
