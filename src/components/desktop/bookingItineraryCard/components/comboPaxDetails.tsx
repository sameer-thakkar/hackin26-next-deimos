import Conditional from 'Components/common/conditional';

import {
	getBookingPriceBreakupByPaxType,
	getBreakupObject,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';
import { getAvailableInventory } from 'Utils/pricingUtils';

import { PROFILE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { useBookingContext } from '../hooks/BookingStateContext';

import { PriceDetail } from './PriceDetail';

export const ComboPaxDetails = ({
	tourId,
	selectionState,
	isMobile = false,
	shouldShowEachPaxPrice = false,
}: {
	tourId: string;
	selectionState: Record<string, any>;
	isMobile?: boolean;
	shouldShowEachPaxPrice?: boolean;
}) => {
	const { booking, pricing, product } = useBookingContext();
	const {
		selectedTourDate,
		selectedTourTime,
		tourSelectionMap,
		tourGroupSize,
	} = selectionState;

	const breakup = getBreakupObject(booking);
	const priceBreakupByPaxType = getBookingPriceBreakupByPaxType(
		breakup,
		tourId,
	);

	const inventory = getAvailableInventory(
		{
			date: selectedTourDate,
			time: selectedTourTime,
			tourId,
		},
		pricing,
	);

	if (!inventory) return null;

	const { priceProfile, paxValidation } = inventory;

	if (!priceProfile) return null;

	const { priceProfileType, persons } = priceProfile;

	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		return (
			<>
				{persons?.map(({ type: paxType, retailPrice }: any) => {
					const paxNum = tourSelectionMap?.[paxType];
					const name =
						(Number(paxNum) > 1
							? strings.CP_PERSON_TYPES[paxType]?.plural
							: strings.CP_PERSON_TYPES[paxType]?.singular) ||
						paxValidation?.[paxType]?.displayName;
					const price = priceBreakupByPaxType?.[paxType]?.retailPrice;

					if (typeof price !== 'number') return <></>;

					const paxSelectionText = `${paxNum} ${name}`;
					const priceText = formatPrice(price, product?.currency);
					const priceForSinglePax = formatPrice(
						retailPrice,
						product?.currency,
					);

					return (
						<>
							<Conditional key={paxType} if={Number(paxNum) > 0}>
								<PriceDetail
									selection={
										shouldShowEachPaxPrice
											? `${paxSelectionText} (${priceForSinglePax} ${strings.EACH})`
											: paxSelectionText
									}
									price={priceText}
									isMobile={isMobile}
								/>
							</Conditional>
						</>
					);
				})}
			</>
		);
	}

	const groupPrice = priceBreakupByPaxType?.GROUP?.retailPrice;

	return (
		<>
			<Conditional if={Number(tourGroupSize) > 0 && groupPrice}>
				<PriceDetail
					selection={strings.formatString(
						strings.PPD_GROUP_SIZE,
						tourGroupSize || 0,
					)}
					price={formatPrice(groupPrice, product.currency)}
					isMobile={isMobile}
				/>
			</Conditional>
		</>
	);
};
