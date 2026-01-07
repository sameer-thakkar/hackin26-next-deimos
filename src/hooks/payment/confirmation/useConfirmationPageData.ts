import { useLayoutEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import type {
	TConfirmationPageData,
	TItineraryDetails,
	TPaymentAnimationProps,
} from 'src/types/paymentVerification';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import { checkIsEmptyObject } from 'Utils/crossSell/baseUtils';
import { isPaymentVerificationFlowEnabled } from 'Utils/paymentUtils';
import { getProductFeatureFlags } from 'Utils/stateUtils';

import { fetchGuestCount } from 'Thunks/domain';
import { fetchItineraryDetails } from 'Thunks/itinerary';
import { fetchProductFeatureFlags } from 'Thunks/product';
import { changePage } from 'Actions/page';

import { LOG_LEVELS, PAGE_TYPE } from 'Constants/constants';

import { extractItineraryData } from './itineraryUtils';

/**
 * Fetches confirmation page data (payment method, skip animation flag) on the client side.
 * Uses useLayoutEffect to ensure data is available before first render, preventing animation glitches.
 */
export const useConfirmationPageData = (): TConfirmationPageData => {
	const router = useRouter();
	const dispatch = useDispatch();
	const { piid, lang, id, _pv_state: skipAnimationQuery } = router.query;

	const [paymentMethod, setPaymentMethod] =
		useState<TPaymentAnimationProps['paymentMethod']>(undefined);
	const [skipAnimation, setSkipAnimation] = useState<boolean>(false);
	const [isLoading, setIsLoading] = useState<boolean>(true);
	const [amount, setAmount] = useState<number | undefined>(undefined);
	const [tgid, setTgid] = useState<string>('');

	// Track if component is mounted to prevent state updates after unmount
	const isMountedRef = useRef(true);

	const productFeatureFlags = useSelector((state: any) =>
		getProductFeatureFlags(state, String(id)),
	);

	useLayoutEffect(() => {
		if (typeof window === 'undefined') {
			setIsLoading(false);
			return;
		}

		isMountedRef.current = true;

		const fetchData = async () => {
			try {
				await Promise.all([
					dispatch(changePage(PAGE_TYPE.ORDER_CONFIRMATION)),
					dispatch(fetchGuestCount()),
					...(checkIsEmptyObject(productFeatureFlags) &&
					id &&
					typeof id === 'string'
						? [dispatch(fetchProductFeatureFlags({ id }))]
						: []),
				]);

				if (skipAnimationQuery === '1') {
					if (isMountedRef.current) {
						setSkipAnimation(true);
						setIsLoading(false);
					}
					return;
				}

				if (piid && typeof piid === 'string') {
					await dispatch(
						fetchItineraryDetails({
							piid,
							lang: typeof lang === 'string' ? lang : undefined,
							includeCardDetails: false,
							callback: (itineraryData: TItineraryDetails) => {
								if (!isMountedRef.current) {
									return;
								}

								const extractedData =
									extractItineraryData(itineraryData);
								const paymentMethodFromItinerary =
									extractedData.paymentMethod;
								const tgidFromItinerary =
									extractedData.productId;

								logCoralogixMissingItineraryData(itineraryData);

								const pricePayable =
									extractedData.pricePayableClientCurrencyAmount;

								const isZeroDollarBooking =
									(pricePayable === undefined ||
										pricePayable === 0.0 ||
										pricePayable === 0) &&
									!paymentMethodFromItinerary;

								// Default to skipping animation
								let shouldSkipAnimation = true;

								// Only show animation if tgid is in allowed list AND
								// (has payment method OR is zero-dollar booking)
								if (
									tgidFromItinerary &&
									isPaymentVerificationFlowEnabled({
										tgid: tgidFromItinerary,
									})
								) {
									if (
										paymentMethodFromItinerary ||
										(!paymentMethodFromItinerary &&
											isZeroDollarBooking)
									) {
										shouldSkipAnimation = false;
									}
								}

								setPaymentMethod(
									paymentMethodFromItinerary as TPaymentAnimationProps['paymentMethod'],
								);
								setSkipAnimation(shouldSkipAnimation);
								setAmount(pricePayable);
								setTgid(tgidFromItinerary);
							},
						}),
					);
				} else {
					if (isMountedRef.current) {
						setSkipAnimation(true);
					}
				}
			} catch (error) {
				if (isMountedRef.current) {
					setSkipAnimation(true);
				}
			} finally {
				if (isMountedRef.current) {
					setIsLoading(false);
				}
			}
		};

		fetchData();

		return () => {
			isMountedRef.current = false;
		};
	}, [piid, lang, id, skipAnimationQuery, dispatch]);

	return {
		paymentMethod,
		skipAnimation,
		isLoading,
		amount,
		tgid,
	};
};

/**
 * Logs missing itinerary data to Coralogix if tgid or paymentMethod is null/undefined
 */
const logCoralogixMissingItineraryData = (
	itineraryData: TItineraryDetails,
): void => {
	const extractedData = extractItineraryData(itineraryData);
	const tgidFromItinerary = extractedData.productId;
	const paymentMethodFromItinerary = extractedData.paymentMethod;
	const secureId = itineraryData.secureId;

	if (!tgidFromItinerary) {
		sendCoralogixLog({
			title: 'Confirmation Page Missing TGID',
			severity: LOG_LEVELS.INFO as any,
			id: secureId ?? undefined,
			metaData: itineraryData,
			methodName: 'logCoralogixMissingItineraryData',
		});
	}

	if (!paymentMethodFromItinerary) {
		sendCoralogixLog({
			title: 'Confirmation Page Missing Payment Method',
			severity: LOG_LEVELS.INFO as any,
			id: secureId ?? undefined,
			metaData: itineraryData,
			methodName: 'logCoralogixMissingItineraryData',
		});
	}
};
