import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';

import { CROSS_SELL_EVENT_PROPERTIES } from 'Containers/mobile/crossSell/providers/Analytics';
import { useCrossSellAnalytics } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useCrossSellAnalytics';
import { useUpsertCart } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useUpsertCart';

import { getFirstAvailablePaxType } from 'Utils/crossSell/baseUtils';

import {
	removeBookingStore,
	resetBookingStore,
	setBookingUserFields,
	transferCartSelections,
} from 'Actions/booking';
import { initializeCartSelectionStoreItem } from 'Actions/cart';

import type { IAddOnProductCardBase } from '../addOn/AddOn';
import { AddOnProductCard } from '../addOn/AddOn';
import { useProductSelectionManager } from '../hooks/useProductSelectionManager';
import { useSelectionLoading } from '../hooks/useSelectionLoading';
import { useStoreData } from '../hooks/useStoreData';

interface IProductCardWrapper extends IAddOnProductCardBase {
	baseTourGroupId: number | string;
}

const AddOnCardWrapper: React.FC<IProductCardWrapper> = memo(
	(props: IProductCardWrapper) => {
		const { baseTourGroupId, tourGroupId, productRank, ...restProps } =
			props;

		const dispatch = useDispatch();
		const [isCardSelected, setIsCardSelected] = useState<boolean>(false);

		const { trackAddOnProductAdded, trackExperiencePaxUpdated } =
			useCrossSellAnalytics();

		const recommendationProductCommonAnalyticsProps = useMemo(
			() => ({
				[CROSS_SELL_EVENT_PROPERTIES.TGID]: tourGroupId,
				[CROSS_SELL_EVENT_PROPERTIES.TOUR_GROUP_ID]: tourGroupId,
				[CROSS_SELL_EVENT_PROPERTIES.RANK_OF_TGID]: productRank,
				[CROSS_SELL_EVENT_PROPERTIES.PRICE]:
					restProps?.listingPrice?.finalPrice,
				[CROSS_SELL_EVENT_PROPERTIES.AVG_RATING]:
					restProps?.reviewsDetails?.averageRating,
				[CROSS_SELL_EVENT_PROPERTIES.CATEGORY]:
					restProps?.primaryCategory?.displayName,
				[CROSS_SELL_EVENT_PROPERTIES.CATEGORY_ID]:
					restProps?.primaryCategory?.id,
				[CROSS_SELL_EVENT_PROPERTIES.SUB_CATEGORY_ID]:
					restProps?.subCategory?.id,
				[CROSS_SELL_EVENT_PROPERTIES.SUB_CATEGORY_NAME]:
					restProps?.subCategory?.displayName,
				[CROSS_SELL_EVENT_PROPERTIES.EXPERIENCE_NAME]: restProps?.name,
				[CROSS_SELL_EVENT_PROPERTIES.CITY]: restProps?.cityDisplayName,
				[CROSS_SELL_EVENT_PROPERTIES.TOUR_ID]:
					restProps?.listingPrice?.tourId,
			}),
			[
				tourGroupId,
				productRank,
				restProps?.listingPrice?.finalPrice,
				restProps?.listingPrice?.tourId,
				restProps?.reviewsDetails?.averageRating,
				restProps?.primaryCategory?.displayName,
				restProps?.primaryCategory?.id,
				restProps?.subCategory?.id,
				restProps?.subCategory?.displayName,
				restProps?.name,
				restProps?.cityDisplayName,
			],
		);

		useEffect(() => {
			dispatch(
				initializeCartSelectionStoreItem({ id: String(tourGroupId) }),
			);
		}, [dispatch, tourGroupId]);

		const {
			baseExperienceBooking,
			baseExperiencePriceProfile,
			baseExperienceSelectedDate,
			checkoutMetadata,
			groupSize,
			isPriceFetching,
			isProductFetching,
			language,
			pricingDetails,
			productCalendarInventoryData,
			productDetails,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			selectionMap,
			bookingTgids,
			bookingSelectionMap,
		} = useStoreData(tourGroupId, baseTourGroupId);

		const { priceProfile, paxValidation } = useProductSelectionManager({
			analyticsProps: recommendationProductCommonAnalyticsProps,
			baseExperienceBooking,
			baseExperiencePriceProfile,
			baseExperienceSelectedDate,
			checkoutMetadata,
			isAddOnProduct: true,
			isCardSelected,
			language,
			pricingDetails,
			productCalendarInventoryData,
			productDetails,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			tourGroupId,
			bookingSelectionMap,
		});

		const { updateCartItems } = useUpsertCart();

		const cartSelectionDetails = useMemo(
			() => ({
				selectedDate,
				selectedTime,
				selectedTourId,
				selectedVariantId,
				selectionMap,
				groupSize,
				priceProfile,
				id: String(tourGroupId),
			}),
			[
				groupSize,
				priceProfile,
				selectedDate,
				selectedTime,
				selectedTourId,
				selectedVariantId,
				selectionMap,
				tourGroupId,
			],
		);

		const onCartAdditionSuccess = useCallback(() => {
			dispatch(resetBookingStore({ id: tourGroupId }));
			dispatch(transferCartSelections(cartSelectionDetails, language));
			dispatch(
				setBookingUserFields({
					id: String(tourGroupId),
					tourId: selectedTourId,
					time: String(selectedTime),
					pricing: pricingDetails,
				}),
			);
		}, [
			cartSelectionDetails,
			dispatch,
			language,
			pricingDetails,
			selectedTime,
			selectedTourId,
			tourGroupId,
		]);

		const onCartAdditionError = useCallback(() => {
			setIsCardSelected(false);
		}, []);

		const addItemToCartSelections = useCallback(() => {
			updateCartItems({
				cartSelectionDetails,
				action: 'add',
				onSuccess: onCartAdditionSuccess,
				onError: onCartAdditionError,
			});
		}, [
			cartSelectionDetails,
			onCartAdditionError,
			onCartAdditionSuccess,
			updateCartItems,
		]);

		const removeItemFromCartSelections = useCallback(() => {
			setIsCardSelected(false);
			updateCartItems({
				action: 'delete',
				tgid: tourGroupId,
				onSuccess: () => {
					dispatch(removeBookingStore({ id: tourGroupId }));
				},
			});
		}, [dispatch, tourGroupId, updateCartItems]);

		const onProductCardSelected = useCallback(
			(count: number) => {
				setIsCardSelected(true);
				trackAddOnProductAdded({
					...recommendationProductCommonAnalyticsProps,
					[CROSS_SELL_EVENT_PROPERTIES.PAX_COUNT]: count,
				});
			},
			[trackAddOnProductAdded, recommendationProductCommonAnalyticsProps],
		);

		const trackOnPeopleChange = (count: number) => {
			if (priceProfile) {
				const paxType = getFirstAvailablePaxType(priceProfile);
				trackExperiencePaxUpdated({
					...recommendationProductCommonAnalyticsProps,
					[CROSS_SELL_EVENT_PROPERTIES.PAX_COUNT]: count,
					[CROSS_SELL_EVENT_PROPERTIES.PAX_TYPE]: paxType,
				});
			}
		};

		const { isSelectionLoading } = useSelectionLoading(
			isProductFetching,
			isPriceFetching,
			productDetails,
			pricingDetails,
		);

		const shouldShowCardExpandedState = Boolean(
			isCardSelected &&
				!isSelectionLoading &&
				productDetails &&
				pricingDetails,
		);

		useEffect(() => {
			if (bookingTgids?.length >= 1) {
				setIsCardSelected(
					(bookingTgids as Array<string>)?.includes(
						String(tourGroupId),
					),
				);
			}
		}, [bookingTgids?.length]);

		return (
			<AddOnProductCard
				isCardSelected={isCardSelected}
				isSelectionLoading={isSelectionLoading}
				paxValidation={paxValidation}
				priceProfile={priceProfile}
				pricingDetails={pricingDetails}
				productRank={productRank}
				selectionMap={selectionMap}
				selectedTourId={selectedTourId}
				shouldShowCardExpandedState={shouldShowCardExpandedState}
				tourGroupId={tourGroupId}
				addItemToCartSelections={addItemToCartSelections}
				onProductCardSelected={onProductCardSelected}
				trackOnPeopleChange={trackOnPeopleChange}
				baseExperienceBooking={baseExperienceBooking}
				baseExperiencePriceProfile={baseExperiencePriceProfile}
				removeItemFromCartSelections={removeItemFromCartSelections}
				{...restProps}
			/>
		);
	},
);

AddOnCardWrapper.displayName = 'ProductCardWrapper';

export { AddOnCardWrapper };
