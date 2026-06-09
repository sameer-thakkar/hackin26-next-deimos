import { useCallback } from 'react';
import { useRouter } from 'next/router';
import { useMutation } from '@tanstack/react-query';
import cookie from 'nookies';
import type { Booking, SelectionMap } from 'src/types/booking';
import type { BreakupResponse } from 'src/types/breakup';
import type { CartItem } from 'src/types/cart';

import { notify } from 'Components/common/notify';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { ENDPOINTS } from 'Utils/apiEndpoints';
import { getPriceProfile } from 'Utils/bookingUtils';
import { checkIsEmptyObject } from 'Utils/crossSell/baseUtils';
import type {
	ICartSelectionItemDetails,
	ICartUpsertBookingItem,
	ICartUpsertRequestObject,
	IPriceProfile,
	TUpdateCartRequestVariables,
} from 'Utils/crossSell/types';
import fetchWrapper from 'Utils/fetchWrapper';
import {
	getBookingStore,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getPricingStore,
	getSandboxID,
} from 'Utils/stateUtils';
import { getApiBaseUrl, getQueryObjectFromUrl } from 'Utils/urlUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { receiveCartBreakup } from 'Actions/breakup';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { COOKIE, PROFILE_TYPE } from 'Constants/constants';

import { CROSS_SELL_EVENT_PROPERTIES } from '../../providers/Analytics';

import { useCrossSellAnalytics } from './useCrossSellAnalytics';

/**
 * Sends a request to upsert cart selections data.
 * @param {ICartUpsertRequestObject} requestObject - The object containing cart upsert data.
 * @param {string} hostName - The base URL for the API.
 * @param {string} hsid - The session ID cookie value.
 * @returns {Promise<Response | null>} The API response or null if requestObject is invalid or hsid is missing.
 */
const postCartSelectionsData = async (
	requestObject: ICartUpsertRequestObject,
	hsid: string,
	intl: TIntlAdapter,
) => {
	if (!requestObject || !hsid || requestObject.items.length === 0)
		return null;

	const hostname = getApiBaseUrl();
	const fetchUrl = `${hostname}${ENDPOINTS.UPSERT_CART}`;

	const apiResponse = await fetchWrapper(fetchUrl, {
		method: 'POST',
		hsid,
		intl,
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(requestObject),
	});

	return apiResponse;
};

export const deleteCart = async (
	tgid: string,
	hsid: string,
	intl?: TIntlAdapter,
) => {
	try {
		const fetchUrl = `${getApiBaseUrl()}${
			ENDPOINTS.CART
		}?baseTourGroupId=${tgid}`;

		const apiResponse = await fetchWrapper(fetchUrl, {
			method: 'DELETE',
			hsid,
			intl,
		});
		return apiResponse;
	} catch (e) {
		return;
	}
};

const isValidBooking = (booking: Booking | null): boolean =>
	Boolean(
		booking?.selectedDate &&
			booking?.selectedTime &&
			(booking?.selectionMap || booking?.groupSize > 0),
	);

const getPriceProfileType = (
	priceProfile: IPriceProfile | null,
	selectionMap: SelectionMap | null,
	groupSize: number,
): (typeof PROFILE_TYPE)[keyof typeof PROFILE_TYPE] => {
	if (priceProfile) {
		return priceProfile.priceProfileType;
	}

	return checkIsEmptyObject(selectionMap!) && groupSize > 0
		? PROFILE_TYPE.PER_GROUP
		: PROFILE_TYPE.PER_PERSON;
};

/**
 * Creates a cart upsert item based on the provided booking selections and price profile.
 * @param {string | null} tourGroupId - The ID of the tour group.
 * @param {IBookingStoreObject | ICartSelectionItemDetails} bookingSelections - The booking selections.
 * @param {IPriceProfile} priceProfile - The price profile object.
 * @returns {ICartUpsertBookingItem | null} The created cart upsert item or null if required fields are missing.
 */
const createCartUpsertItem = (
	tourGroupId: string | null,
	bookingSelections: Booking | ICartSelectionItemDetails,
	priceProfile: IPriceProfile | null,
): ICartUpsertBookingItem | null => {
	const {
		selectedVariantId,
		selectedTourId,
		selectedDate,
		selectedTime,
		selectionMap,
		groupSize = 0,
	} = bookingSelections ?? {};

	if (
		!(
			selectedTourId &&
			selectedVariantId &&
			selectedDate &&
			selectedTime &&
			tourGroupId
		)
	) {
		return null;
	}

	const priceProfileType = getPriceProfileType(
		priceProfile,
		selectionMap,
		groupSize,
	);

	const paxInformation =
		priceProfileType === PROFILE_TYPE.PER_PERSON
			? selectionMap
			: {
					GROUP: groupSize,
			  };

	return {
		tourGroupId,
		variantId: selectedVariantId,
		tourIds: [selectedTourId],
		tourInformation: {
			[selectedTourId]: {
				inventoryDate: selectedDate,
				inventoryTime: selectedTime,
				paxInformation,
				priceProfileType,
			},
		},
	};
};

/**
 * Creates a list of cart upsert items from the booking store and pricing store.
 * @param {Record<string, IBookingStoreObject>} bookingStore - The booking store containing all bookings.
 * @param {Record<string, IPriceProfile>} pricingStore - The pricing store containing price profiles.
 * @returns {Array<ICartUpsertBookingItem>} An array of cart upsert items.
 */
const createCartUpsertItemList = (
	bookingStore: Record<string, Booking>,
	pricingStore: Record<string, IPriceProfile>,
	baseTgid: string,
): Array<ICartUpsertBookingItem> => {
	return Object.entries(bookingStore ?? {}).reduce(
		(
			acc: Array<ICartUpsertBookingItem>,
			[tourGroupId, bookingSelections],
		) => {
			if (!isValidBooking(bookingSelections)) return acc;
			try {
				const pricing = pricingStore[tourGroupId];
				const priceProfile = getPriceProfile(
					pricing,
					bookingSelections,
				);

				const cartItem = createCartUpsertItem(
					tourGroupId,
					bookingSelections,
					priceProfile,
				);

				if (cartItem && baseTgid == tourGroupId) {
					acc = [cartItem, ...acc];
				} else if (cartItem) {
					acc.push(cartItem);
				}
			} catch (error) {
				//no-op
			}

			return acc;
		},
		[],
	);
};

interface ICartUpsertRequestObjectProps {
	pricingStore: Record<string, any>;
	bookingStore: Record<string, Booking> | null;
	language: string;
	currency: string;
	baseTgid: string;
}

interface ICartUpsertAddProps extends ICartUpsertRequestObjectProps {
	cartSelectionItemDetails?: ICartSelectionItemDetails;
}
interface TCartUpsertDeleteProps extends ICartUpsertRequestObjectProps {
	tgid: string | number;
}

const createUpsertAddObject = ({
	bookingStore,
	pricingStore,
	language,
	currency,
	cartSelectionItemDetails,
	baseTgid,
}: ICartUpsertAddProps): ICartUpsertRequestObject => {
	const items = bookingStore
		? createCartUpsertItemList(bookingStore, pricingStore, baseTgid)
		: [];

	if (cartSelectionItemDetails) {
		const { id: tourGroupId, priceProfile } = cartSelectionItemDetails;
		const newCartItem = createCartUpsertItem(
			tourGroupId,
			cartSelectionItemDetails,
			priceProfile,
		);

		/**
		 * pushing only if the given product-id is not present in the array
		 * this is only a tgid-level check
		 */
		if (newCartItem) {
			const existingItemIndex = items.findIndex(
				item => item.tourGroupId === tourGroupId,
			);

			if (existingItemIndex !== -1) {
				items[existingItemIndex] = newCartItem;
			} else {
				items.push(newCartItem);
			}
		}
	}

	return {
		items,
		language,
		currency,
		populateBreakup: true,
	};
};

const createUpsertDeleteObject = ({
	bookingStore,
	pricingStore,
	language,
	currency,
	tgid,
	baseTgid,
}: TCartUpsertDeleteProps): ICartUpsertRequestObject => {
	const items = bookingStore
		? createCartUpsertItemList(bookingStore, pricingStore, baseTgid).filter(
				booking => String(booking.tourGroupId) !== String(tgid),
		  )
		: [];

	return {
		items,
		language,
		currency,
		populateBreakup: true,
	};
};

export const useUpsertCart = () => {
	const intl = useIntlAdapter();
	const router = useRouter();
	const { id: baseTgid, currencyCode } = getQueryObjectFromUrl(
		router.asPath,
	) as Record<string, string>;
	const { bookingStore, pricingStore, stateCurrencyCode, language, hsid } =
		useAppSelector(state => ({
			bookingStore: getBookingStore(state) as Record<string, Booking>,
			pricingStore: getPricingStore(state) as Record<string, any>,
			language: getCurrentLanguageCode(state).toUpperCase(),
			stateCurrencyCode: getCurrentCurrency(state),
			hsid: getSandboxID(state),
		}));

	const dispatch = useAppDispatch();

	const cookies = cookie.get();
	const cookieCurrency = cookies[COOKIE.CURRENT_CURRENCY];
	const currentCurrencyCode =
		stateCurrencyCode || cookieCurrency || currencyCode;

	const { trackErrorViewed } = useCrossSellAnalytics();

	const updateCart = useCallback(
		async (requestVariables: TUpdateCartRequestVariables) => {
			let requestObject: ICartUpsertRequestObject | null = null;

			if (requestVariables.action === 'add') {
				requestObject = createUpsertAddObject({
					cartSelectionItemDetails:
						requestVariables.cartSelectionDetails,
					bookingStore,
					pricingStore,
					language,
					currency: currentCurrencyCode,
					baseTgid,
				});
			} else if (requestVariables.action === 'delete') {
				requestObject = createUpsertDeleteObject({
					bookingStore,
					pricingStore,
					language,
					currency: currentCurrencyCode,
					tgid: requestVariables.tgid,
					baseTgid,
				});
			}

			if (!requestObject) return;

			const response = await postCartSelectionsData(
				requestObject,
				hsid,
				intl,
			);
			if (!response) return;

			const data = await response.json();
			const isBaseProductUnavailable =
				data.unavailableCartItems.findIndex(
					(item: CartItem) => item.tourGroupId == Number(baseTgid),
				) !== -1;
			if (isBaseProductUnavailable)
				trackEvent({
					eventName: 'Error Viewed',
					[CROSS_SELL_EVENT_PROPERTIES.ERROR]: 'No Inventory',
					[ANALYTICS_PROPERTIES.TGID]: baseTgid,
					[CROSS_SELL_EVENT_PROPERTIES.IS_BASE_TGID]: true,
				});
			return { ...data, isBaseProductUnavailable };
		},
		[bookingStore, currentCurrencyCode, hsid, intl, language, pricingStore],
	);

	const onCartUpdateSuccessful = useCallback(
		(
			{
				breakup,
			}: { breakup: BreakupResponse; isBaseProductUnavailable: boolean },
			mutationVariables: any,
		) => {
			mutationVariables?.onSuccess?.();
			dispatch(
				receiveCartBreakup({
					breakup,
					timestamp: new Date().getTime(),
				}),
			);
		},
		[dispatch],
	);

	const onCartUpdateError = useCallback(
		(error: any, mutationVariables: any) => {
			mutationVariables?.onError?.();

			dispatch(
				setAPIServerAPIStatus(ENDPOINTS.UPSERT_CART, error?.status),
			);

			/* do not show error notification for base experience */
			if (
				mutationVariables.action === 'add' &&
				mutationVariables.cartSelectionDetails
			) {
				notify.show({
					text: intl.getMessage<string>(
						'RECOMMENDATIONS_PAGE.COULD_NOT_ADD_EXP',
					),
					type: 'error',
					timeout: 3000,
				});
			}

			trackErrorViewed({
				[CROSS_SELL_EVENT_PROPERTIES.TGID]:
					mutationVariables?.cartSelectionDetails?.id,
				[CROSS_SELL_EVENT_PROPERTIES.ERROR]: `Couldn't add experience`,
			});
		},
		[dispatch, trackErrorViewed, intl],
	);

	const {
		mutate: updateCartItems,
		isLoading: isCartUpdateLoading,
		isError: isCartUpdateError,
		reset: resetCartUpdation,
		data: { isBaseProductUnavailable, ...updatedCartData } = {},
	} = useMutation({
		mutationFn: updateCart,
		onSuccess: onCartUpdateSuccessful,
		onError: onCartUpdateError,
	});

	return {
		isCartUpdateError,
		isCartUpdateLoading,
		resetCartUpdation,
		updateCartItems,
		updatedCartData,
		isBaseProductUnavailable,
	};
};
