import { useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Box, Icon, Text } from '@headout/eevee';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Ticket from '@headout/onix/web/ui/stroke/Ticket';
import Users from '@headout/onix/web/ui/stroke/Users';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { DateCard } from 'Components/common/dateCard';
import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getComboTourTime,
	getPeopleDisplayDescription,
	getTotalGuestCount,
	getTourSelectionState,
	shouldTriggerDateAnimation,
} from 'Utils/bookingUtils';
import { getDateDayAndMonth } from 'Utils/dateUtils';
import { getTour } from 'Utils/pricingUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { Heading, RowLayout } from './style';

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
		gap: 10px;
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
	tourNumber,
}: {
	tourId: string;
	pricing: any;
	booking: any;
	shouldTriggerDateAnimation: boolean;
	tourNumber: number;
}) => {
	const intl = useIntlAdapter();
	const lang = useAppSelector(getCurrentLanguageCode);
	const tour = getTour(pricing, tourId);
	const selectionState = getTourSelectionState(booking, tourId);
	const {
		name: tourName = '',
		primaryVariantName = '',
		parentProductName: productName = '',
	} = tour ?? {};
	const variantName = primaryVariantName || tourName;
	const paxTypes = useAppSelector(getAllPaxTypes);

	const { selectedTourDate, selectedTourTime } = selectionState;

	const { date, month, day } = getDateDayAndMonth(selectedTourDate);

	const time = getComboTourTime({
		tour,
		pricing,
		selectedTourDate,
		selectedTourTime,
		lang,
	});

	const firstAvailableTourDate =
		pricing?.sortedInventoryDatesByTour?.[tourId]?.[0];
	const isFirstAvailableDateSelected =
		firstAvailableTourDate === selectedTourDate;

	const comboTourBooking = booking.comboSelections[tourId];
	const guestCount = getTotalGuestCount(comboTourBooking);
	const paxDescription = getPeopleDisplayDescription({
		booking,
		pricing,
		tourId,
		paxTypes,
	});

	return (
		<Box display='flex' flexDirection='column' gap='space.8'>
			<Box
				display='flex'
				flexDirection='row'
				gap='space.6'
				padding='4px 0'
				background='linear-gradient(90deg, transparent 33.07%, #f8f8f8 -13.01%)'
				borderRadius='radius.4'
				alignItems='center'
			>
				<Box
					width='16px'
					height='16px'
					backgroundColor='core.grey.800'
					borderRadius='radius.4'
					display='flex'
					justifyContent='center'
					alignItems='center'
				>
					<Text
						textStyle='ui.label.small.heavy'
						color='core.primary.white'
					>
						{tourNumber}
					</Text>
				</Box>
				<Text
					textStyle='ui.label.regular.heavy'
					color='core.grey.800'
					className={css({
						whiteSpace: 'nowrap',
						overflow: 'hidden',
						textOverflow: 'ellipsis',
						paddingTop: '2px',
						marginTop: '-2px',
					})}
				>
					{productName}
				</Text>
			</Box>
			<SubSection>
				<DateCard
					date={date}
					month={month}
					day={day}
					triggerAnimation={
						isFirstAvailableDateSelected ||
						shouldTriggerDateAnimation
					}
				/>
				<div>
					<Conditional if={variantName}>
						<RowLayout>
							<Icon
								svg={Ticket}
								width={16}
								className={iconClass}
							/>
							<Text
								textStyle='ui.label.regular'
								color='core.grey.800'
								className={css({
									whiteSpace: 'nowrap',
									overflow: 'hidden',
									textOverflow: 'ellipsis',
									paddingBottom: '2px',
								})}
							>
								{variantName}
							</Text>
						</RowLayout>
					</Conditional>
					<Conditional if={time}>
						<RowLayout>
							<Icon
								svg={Clock}
								width={16}
								className={iconClass}
							/>
							<Text
								textStyle='ui.label.regular'
								color='core.grey.800'
							>
								{time}
							</Text>
						</RowLayout>
					</Conditional>
					<RowLayout>
						<Icon
							svg={Users}
							width={16}
							aria-label='user selection'
							className={iconClass}
						/>
						<Text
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
									{intl.formatMessage(
										'GROUP_OF',
										guestCount ?? 0,
									)}
								</>
								<>
									<RenderOneOf
										positionalConditions={[
											!!paxDescription,
										]}
									>
										<>{paxDescription}</>
										<>
											{`${guestCount} ${
												guestCount > 1
													? paxTypes?.GENERAL
															?.displayNamePlural
													: paxTypes?.GENERAL
															?.displayName
											}`}
										</>
									</RenderOneOf>
								</>
							</RenderOneOf>
						</Text>
					</RowLayout>
				</div>
			</SubSection>
		</Box>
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
			{tourIds?.map((tourId: string, idx: number) => (
				<TourDetails
					key={tourId}
					tourId={tourId}
					pricing={pricing}
					booking={booking}
					shouldTriggerDateAnimation={triggerDateAnimation}
					tourNumber={idx + 1}
				/>
			))}
		</Section>
	);
};
