import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { DateCard } from 'Components/common/dateCard';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';

import { getDateDayAndMonth } from 'Utils/dateUtils';

import { ItinerarySelectionDetails } from './itinerarySelectionDetails';

const containerClass = (showOldLayout: boolean) =>
	css({
		display: 'flex',
		gap: showOldLayout ? 'space.6' : 'space.12',
		alignItems: 'flex-start',
	});

const itineraryDetailsClass = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.6',
});

export const ItinerarySelectionDetailsWithCard = ({
	id,
	seatNumbers,
	showTimeSection = true,
	showOldDateLayout = false,
	isPaymentPage = false,
}: {
	id: string;
	seatNumbers?: string[];
	showTimeSection?: boolean;
	showOldDateLayout?: boolean;
	isPaymentPage?: boolean;
}) => {
	const { selectedDate, pricing } = useBookingCardCheckoutContext({
		seatNumbers,
		id,
	});

	const isFirstAvailableDateSelected =
		pricing?.sortedInventoryDates?.[0] === selectedDate;

	const { date, month, day } = getDateDayAndMonth(selectedDate);

	return (
		<div className={containerClass(showOldDateLayout)}>
			<Conditional if={!showOldDateLayout}>
				<DateCard
					date={date}
					month={month}
					day={day}
					triggerAnimation={isFirstAvailableDateSelected}
				/>
			</Conditional>
			<div className={itineraryDetailsClass}>
				<ItinerarySelectionDetails
					seatNumbers={seatNumbers}
					id={id}
					showTimeSection={showTimeSection}
					showDateSection={showOldDateLayout}
					isPayNowPage={isPaymentPage}
				/>
			</div>
		</div>
	);
};
