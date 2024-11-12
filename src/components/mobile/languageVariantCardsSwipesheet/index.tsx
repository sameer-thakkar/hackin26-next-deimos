import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';

import { LanguageVariantSwipeSheetProps } from 'Components/mobile/languageVariantCardsSwipesheet/interface';
import { VariantListWrapper } from 'Components/mobile/languageVariantCardsSwipesheet/styles';
import { VariantCard } from 'Components/mobile/languageVariantCardsSwipesheet/variantCards';

import { trackEvent } from 'Utils/analytics';
import {
	getFilteredVariantList,
	getLanguageToursFiltered,
	getVariantOrdering,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import {
	getBooking,
	getCalendarInventories,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { MWEB_DRAWER_TYPES } from 'Constants/constants';

export const LanguageVariantSwipeSheet = ({
	langSelected,
	id,
	onClosestAvailableClick,
	dateChangeBanner,
}: LanguageVariantSwipeSheetProps) => {
	const {
		pricing,
		booking: { selectedDate },
		product,
		inventoryData,
	} = useSelector(state => ({
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		inventoryData: getCalendarInventories(state, id),
		product: getProduct(state, id),
	}));
	const { currency } = pricing;
	const isOpenDated = isTourGroupOpenDated(product);
	const { sortedVariantList } = useMemo(() => {
		if (!pricing) return { sortedVariantList: [] };
		const variantList = getLanguageToursFiltered({
			tourList: getFilteredVariantList({
				pricing,
				selectedDate,
				inventoryData,
			}),
			languageSelected: langSelected,
		});

		const sortedVariantList = getVariantOrdering({
			pricing,
			variantList,
			selectedDate,
		});
		return { sortedVariantList };
	}, [pricing, selectedDate]);

	useEffect(() => {
		trackEvent({
			eventName: 'Select page drawer open',
			[ANALYTICS_PROPERTIES.DRAWER_TYPE]:
				MWEB_DRAWER_TYPES.VARIANTS_DRAWER,
		});
	}, []);

	return (
		<VariantListWrapper data-qa-marker='variant-card-swipe-sheet'>
			{dateChangeBanner}
			{sortedVariantList.map((tour: any) => {
				return (
					<VariantCard
						key={tour.tour.name}
						currency={currency}
						tgid={Number(id)}
						isOpenDated={isOpenDated}
						onClosestAvailableClick={onClosestAvailableClick}
						{...tour}
					/>
				);
			})}
		</VariantListWrapper>
	);
};
