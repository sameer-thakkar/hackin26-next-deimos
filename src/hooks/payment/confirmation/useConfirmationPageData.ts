import { useLayoutEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';

import type {
	TItineraryDetails,
	TPaymentAnimationProps,
	TConfirmationPageData,
} from 'src/types/paymentVerification';

import { extractItineraryData } from './itineraryUtils';

import { checkIsEmptyObject } from 'Utils/crossSell/baseUtils';
import { isPaymentVerificationFlowEnabled } from 'Utils/paymentUtils';
import { getProductFeatureFlags } from 'Utils/stateUtils';

import { fetchGuestCount } from 'Thunks/domain';
import { fetchItineraryDetails } from 'Thunks/itinerary';
import { fetchProductFeatureFlags } from 'Thunks/product';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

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

								let shouldSkipAnimation = false;
								if (
									tgidFromItinerary &&
									!isPaymentVerificationFlowEnabled({
										tgid: tgidFromItinerary,
									})
								) {
									shouldSkipAnimation = true;
								}

								setPaymentMethod(
									paymentMethodFromItinerary as TPaymentAnimationProps['paymentMethod'],
								);
								setSkipAnimation(shouldSkipAnimation);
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
	};
};
