import Conditional from 'Components/common/conditional';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getBookingPriceBreakupByPaxType } from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getAvailableInventory } from 'Utils/pricingUtils';
import { getBreakup } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { PROFILE_TYPE } from 'Constants/constants';

import { PriceDetail } from './PriceDetail';

export const ComboPaxDetails = ({
	id,
	tourId,
	selectionState,
	isMobile = false,
	shouldShowEachPaxPrice = false,
}: {
	tourId: string;
	id: string;
	selectionState: Record<string, any>;
	isMobile?: boolean;
	shouldShowEachPaxPrice?: boolean;
}) => {
	const intl = useIntlAdapter();
	const { pricing, product } = useBookingState({ id });
	const { breakup, paxTypes } = useAppSelector(state => ({
		breakup: getBreakup(state),
		paxTypes: getAllPaxTypes(state),
	}));
	const {
		selectedTourDate,
		selectedTourTime,
		tourSelectionMap,
		tourGroupSize,
	} = selectionState;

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
							? paxTypes?.[paxType]?.displayNamePlural
							: paxTypes?.[paxType]?.displayName) ||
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
											? `${paxSelectionText} (${priceForSinglePax} ${intl.t(
													'EACH',
											  )})`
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
					selection={intl.formatMessage(
						'PPD_GROUP_SIZE',
						tourGroupSize || 0,
					)}
					price={formatPrice(groupPrice, product.currency)}
					isMobile={isMobile}
				/>
			</Conditional>
		</>
	);
};
