import { useEffect, useState } from 'react';

import { filterMissingTGIDsFromStore } from 'Utils/crossSell/baseUtils';

import { useBulkCalendar } from './useBulkCalendar';
import { useBulkInventories } from './useBulkInventories';
import { useBulkProducts } from './useBulkProducts';
import { useBulkUserFields } from './useBulkUserFields';
import { useCartState } from './useCartState';
import { useFetchCart } from './useFetchCart';

export const useSynchronizedCartFetch = ({
	tourGroupId,
	populateBreakup,
	shouldFetchAdditionalData = true,
	disableUserFieldsFetching = false,
}: {
	tourGroupId: number;
	populateBreakup: boolean;
	shouldFetchAdditionalData?: boolean;
	disableUserFieldsFetching?: boolean;
}) => {
	const [hasError, setHasError] = useState<boolean>(false);

	const {
		bookingTgids,
		fromDate,
		toDate,
		calendarInvsStore,
		productStore,
		pricingStore,
	} = useCartState();

	const fetchAdditionalDetails =
		shouldFetchAdditionalData && bookingTgids?.length > 0;

	const {
		isCartFetching,
		isCartFetchSuccess,
		isCartFetchError,
		isCartNotFound,
		isBaseProductUnavailable,
	} = useFetchCart({
		tourGroupId,
		populateBreakup,
	});

	const {
		refetchBulkProducts,
		isBulkProductsSuccess,
		isBulkProductsFetching,
		isBulkProductsError,
	} = useBulkProducts({
		tgids: bookingTgids,
		enabled: false,
		tourGroupId,
	});

	const {
		refetchBulkCalendar,
		isCalendarInventoryFetching,
		isCalendarInventoryError,
	} = useBulkCalendar({
		tgids: bookingTgids,
		enabled: false,
		tourGroupId,
	});

	const {
		refetchBulkInventories,
		isBulkInventorySuccess,
		isBulkInventoryFetching,
		isBulkInventoryError,
	} = useBulkInventories({
		tgids: bookingTgids,
		enabled: false,
		fromDate,
		toDate,
	});

	const {
		refetchBulkUserFields,
		isBulkUserFieldsFetching,
		isBulkUserFieldsError,
	} = useBulkUserFields({
		tgids: bookingTgids,
		enabled: false,
	});

	/* effects */
	useEffect(() => {
		const missingProductDetailsTGIDs = filterMissingTGIDsFromStore(
			bookingTgids,
			productStore,
		);

		if (
			isCartFetchSuccess &&
			fetchAdditionalDetails &&
			missingProductDetailsTGIDs?.length > 0
		) {
			refetchBulkProducts();
		}
	}, [isCartFetchSuccess, fetchAdditionalDetails, refetchBulkProducts]);

	useEffect(() => {
		const missingCalendarTGIDs = filterMissingTGIDsFromStore(
			bookingTgids,
			calendarInvsStore,
		);

		if (
			isCartFetchSuccess &&
			fetchAdditionalDetails &&
			fromDate &&
			toDate &&
			missingCalendarTGIDs?.length > 0
		) {
			refetchBulkCalendar();
		}
	}, [
		isCartFetchSuccess,
		fetchAdditionalDetails,
		fromDate,
		toDate,
		refetchBulkCalendar,
	]);

	useEffect(() => {
		const missingPricingTGIDs = filterMissingTGIDsFromStore(
			bookingTgids,
			pricingStore,
		);

		if (
			isBulkProductsSuccess &&
			fetchAdditionalDetails &&
			fromDate &&
			toDate &&
			missingPricingTGIDs?.length > 0
		) {
			refetchBulkInventories();
		}
	}, [
		isBulkProductsSuccess,
		fetchAdditionalDetails,
		refetchBulkInventories,
		fromDate,
		toDate,
	]);

	useEffect(() => {
		if (
			isBulkProductsSuccess &&
			isBulkInventorySuccess &&
			fetchAdditionalDetails &&
			!disableUserFieldsFetching
		) {
			refetchBulkUserFields();
		}
	}, [
		isBulkProductsSuccess,
		isBulkInventorySuccess,
		fetchAdditionalDetails,
		refetchBulkUserFields,
		disableUserFieldsFetching,
	]);

	useEffect(() => {
		const additionalDataErrorStates = [
			isBulkProductsError,
			isCalendarInventoryError,
			isBulkInventoryError,
			isBulkUserFieldsError,
		];

		const hasAdditionalError = additionalDataErrorStates.some(
			error => error,
		);

		const isAnyError =
			isCartFetchError ||
			(shouldFetchAdditionalData && hasAdditionalError);

		setHasError(isAnyError);
	}, [
		isBulkInventoryError,
		isBulkProductsError,
		isBulkUserFieldsError,
		isCalendarInventoryError,
		isCartFetchError,
		shouldFetchAdditionalData,
	]);

	const isLoading =
		isCartFetching ||
		(shouldFetchAdditionalData &&
			(isBulkProductsFetching ||
				isCalendarInventoryFetching ||
				isBulkInventoryFetching ||
				isBulkUserFieldsFetching));

	return {
		isCartLoading: isLoading,
		isCartError: hasError,
		isCartFetchSuccess,
		isCartNotFound,
		isBaseProductUnavailable,
	};
};
