import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';

import { trackPageLoaded } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getCurrentBookingStage,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getBooking,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import PaxSelectionMobile from '../selectPaxScreen';

import { StyledContainer } from './styles';

export const HOHOSelectScreenMobile = () => {
	const { back, query, pathname, asPath } = useRouter();
	const location = getLocationObjectFromRouter(query, pathname, asPath);

	const stage = getCurrentBookingStage(location);

	const booking = useSelector((state: any) => getBooking(state, query.id));
	const product = useSelector(state => getProduct(state, query.id));
	const pricing = useSelector(state => getPricing(state, query.id));
	const domainConfig = useSelector(getDomainConfig);
	const host = useSelector(getHost);

	const [isPageLoaded, setIsPageLoaded] = useState(false);

	useEffect(() => {
		if (!pricing || !product || !booking) return;

		setIsPageLoaded(true);

		if (!isPageLoaded) {
			trackPageLoaded({
				pageType: PAGE_TYPE.SELECT,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
			});
		}
	}, [isPageLoaded]);

	useEffect(() => {
		const { listingPrice, id, livePricingSupported } = product;
		const { finalPrice, currencyCode } = listingPrice;

		const { tours } = pricing;
		const toursCount = tours?.length;

		const flowType = getAnalyticsFlowType(product);
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: query?.currencyCode,
			toursCount,
			id,
			mbName,
			isLivePricingEnabled,
		});
	}, []);

	return (
		<>
			<CustomHeader onSVGClick={back}>
				<BookingFlowHeader
					title={strings.SELECT_GUESTS}
					stage={stage}
					booking={booking}
					host={host}
					product={product}
				/>
			</CustomHeader>
			<StyledContainer>
				{/* @ts-expect-error */}
				<PaxSelectionMobile showInFullPage={true} />
			</StyledContainer>
		</>
	);
};
