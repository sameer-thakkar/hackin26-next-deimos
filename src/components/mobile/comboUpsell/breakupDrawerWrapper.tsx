import React from 'react';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getTourSelectionState } from 'Utils/bookingUtils';
import { getBookingPriceBreakupByPaxType } from 'Utils/breakupUtils';
import { formatTime, getDayName } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { formatPrice, truncateWithEllipsis } from 'Utils/gen';
import { getAvailableInventory, getTour } from 'Utils/pricingUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';

import { FLEXIBLE_START_TIME, PROFILE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import BreakupPriceProfileContainer from './breakupPriceProfileContainer';
import {
	PaxDetails,
	PaxPrice,
	PaxSelection,
	SlotDetails,
	TourBreakupSection,
	TourDetails,
	TourName,
	TourNumber,
	TourPaxBreakupSection,
	TourTitle,
} from './styles';

interface IBreakupDrawerWrapper {
	booking: any;
	breakup: any;
	currency: any;
	index: number;
	pricing: any;
	tourId: number;
	isLastProduct: boolean;
}

const BreakupDrawerWrapper = ({
	tourId,
	pricing,
	index,
	booking,
	breakup,
	currency,
	isLastProduct,
}: IBreakupDrawerWrapper) => {
	const tour = getTour(pricing, tourId);
	const selectionState = getTourSelectionState(booking, tourId);

	if (!tour || !selectionState) return null;

	let editSectionText = '';
	const {
		selectedTourDate,
		selectedTourTime,
		tourSelectionMap,
		tourGroupSize,
	} = selectionState;
	const dayJSDate = dayjs(selectedTourDate);
	const day = getDayName(dayJSDate);
	const formattedDate = dayJSDate.format('D MMMM, YYYY');

	if (selectedTourTime === FLEXIBLE_START_TIME || !selectedTourTime) {
		editSectionText = `${day}, ${formattedDate}`;
	} else {
		const formattedTime = formatTime(selectedTourTime);
		editSectionText = `${day}, ${formattedDate}, ${formattedTime}`;
	}

	const priceBreakupByPaxType = getBookingPriceBreakupByPaxType(
		breakup,
		String(tourId),
	);

	const inventory = getAvailableInventory(
		{
			date: selectedTourDate,
			time: selectedTourTime,
			tourId,
		},
		pricing,
	);
	const priceProfile = inventory?.priceProfile;
	if (!priceProfile) return null;

	const { priceProfileType, persons } = priceProfile;
	const groupPrice = priceBreakupByPaxType?.GROUP?.listingPrice;

	return (
		<TourBreakupSection key={tourId} $isLast={isLastProduct}>
			<TourDetails>
				<TourTitle>
					<TourNumber>
						<span className='tour-number-text'>{index + 1}</span>
					</TourNumber>
					<TourName>
						<LSpan className='tour-name-text'>
							{truncateWithEllipsis({
								text: getPrefixedTourName(tour),
								limit: 34,
							})}
						</LSpan>
					</TourName>
				</TourTitle>
				<SlotDetails>
					<span className='slot-details'>{editSectionText}</span>
				</SlotDetails>
			</TourDetails>
			<TourPaxBreakupSection>
				<Conditional if={priceProfileType === PROFILE_TYPE.PER_PERSON}>
					{Object.entries(tourSelectionMap || {}).map(
						([paxType, paxNum]) => (
							<BreakupPriceProfileContainer
								key={`${paxType}-${paxNum}`}
								currency={currency}
								paxNum={paxNum}
								paxType={paxType}
								persons={persons}
								priceBreakupByPaxType={priceBreakupByPaxType}
							/>
						),
					)}
				</Conditional>
				<Conditional if={Number(tourGroupSize) > 0 && groupPrice}>
					<PaxDetails>
						<PaxSelection>
							{strings.formatString(
								strings.PPD_GROUP_SIZE,
								tourGroupSize || 0,
							)}
						</PaxSelection>
						<PaxPrice>{formatPrice(groupPrice, currency)}</PaxPrice>
					</PaxDetails>
				</Conditional>
			</TourPaxBreakupSection>
		</TourBreakupSection>
	);
};

export default BreakupDrawerWrapper;
