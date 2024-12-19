import { useCallback } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import CheckoutScreen from 'Containers/mobile/checkoutScreen';
import { useSynchronizedCartFetch } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useSynchronizedCartFetch';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';

import {
	getBookingTgids,
	getPricingStore,
	getProductStore,
	getSandboxID,
} from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { deleteCart } from '../recommendationsPage/hooks/useUpsertCart';

export const CheckoutPage = () => {
	const router = useRouter();
	const { bookingTgids, pricingStoreLength, productStoreLength, hsid } =
		useSelector(
			state => ({
				bookingTgids: getBookingTgids(state),
				productStoreLength: Object.keys(getProductStore(state) || [])
					.length,
				pricingStoreLength: Object.keys(getPricingStore(state) || [])
					.length,
				hsid: getSandboxID(state),
			}),
			shallowEqual,
		);

	const { id } = getQueryObjectFromUrl(router.asPath) as Record<
		string,
		string
	>;

	const { isCartLoading, isCartNotFound, isBaseProductUnavailable } =
		useSynchronizedCartFetch({
			tourGroupId: parseInt(id),
			populateBreakup: true,
		});

	const onCartNotFoundCTAClicked = useCallback(() => {
		deleteCart(id, hsid);
		window.open(`/book/${id}/select/`, '_self');
	}, [id]);

	if (
		isCartLoading ||
		isCartNotFound ||
		isBaseProductUnavailable ||
		bookingTgids.length === 0 ||
		pricingStoreLength === 0 ||
		productStoreLength === 0
	)
		return (
			<>
				<BrandLoader isLoading />
				<Conditional if={!isCartLoading}>
					<LiveInventoryModal
						isMobile
						onClick={onCartNotFoundCTAClicked}
					/>
				</Conditional>
			</>
		);

	return <CheckoutScreen />;
};
