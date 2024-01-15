import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { SelectionLayout } from 'Components/desktop/bookingItineraryCard/components/selection';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';

import { Calendar } from 'Assets/svg/checkout/Calendar';
import { Destination } from 'Assets/svg/checkout/Destination';

import { useHasScrolled } from 'Hooks/useHasScrolled';
import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCurrentBookingStage,
} from 'Utils/bookingFlowUtils';
import {
	getSelectSlotDateTime,
	getTicketDescription,
	triggerSelectPageEvents,
} from 'Utils/bookingUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getBooking,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { removeAfterCharacter } from 'Utils/stringUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	HOHO_BOOKING_FLOW_TRUNCATED_TOUR_NAME_TGIDS,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import PaxSelectionMobile from '../selectPaxScreen';

import {
	BannerBackground,
	BannerImage,
	BannerText,
	Divider,
	NAVBAR_HEIGHT,
	StyledContainer,
} from './styles';

export const HOHOSelectScreenMobile = () => {
	const { back, query, pathname, asPath } = useRouter();
	const location = getLocationObjectFromRouter(query, pathname, asPath);

	const stage = getCurrentBookingStage(location);

	const booking = useSelector((state: any) => getBooking(state, query.id));
	const product = useSelector(state => getProduct(state, query.id));
	const pricing = useSelector(state => getPricing(state, query.id));
	const domainConfig = useSelector(getDomainConfig);
	const host = useSelector(getHost);

	const [bannerHeight, setBannerHeight] = useState(NAVBAR_HEIGHT);
	const [isPageLoaded, setIsPageLoaded] = useState(false);

	const imageUrl = product?.imageUploads?.[0]?.url ?? null;
	const BannerComponent = imageUrl ? BannerImage : BannerBackground;

	const bannerRef = useRef<HTMLDivElement | null>(null);

	useLayoutEffect(() => {
		if (bannerRef.current) {
			setBannerHeight(
				bannerRef.current.getBoundingClientRect().height +
					NAVBAR_HEIGHT,
			);
		}
	}, []);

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

	const hasScrolled = useHasScrolled(bannerRef.current as HTMLElement);

	const lang = query.lang || 'en';
	const { date } = getSelectSlotDateTime(booking, pricing, lang as string);

	const slotEditUrl = getBookingFlowUrl({
		id: product?.id,
		lang,
		stage: BOOKING_FLOW_STAGE.SELECT,
	});

	const slotEditRoute = getBookingFlowRoute({
		lang,
		stage: BOOKING_FLOW_STAGE.SELECT,
	});

	const ticketDescription = getTicketDescription(booking, pricing);

	const shouldTruncateProductName =
		HOHO_BOOKING_FLOW_TRUNCATED_TOUR_NAME_TGIDS.includes(product?.id) &&
		lang === 'en';

	return (
		<>
			<CustomHeader onSVGClick={back} isTransparent={!hasScrolled}>
				<BookingFlowHeader
					title={strings.SELECT_GUESTS}
					stage={stage}
					booking={booking}
					host={host}
					product={product}
					isTransparent={!hasScrolled}
				/>
			</CustomHeader>
			<BannerComponent
				$imageUrl={imageUrl}
				style={{
					height: bannerHeight,
				}}
			>
				<BannerText ref={bannerRef}>
					{shouldTruncateProductName
						? removeAfterCharacter(product?.name, ':')
						: product?.name}
				</BannerText>
			</BannerComponent>

			<StyledContainer>
				<SelectionLayout
					description={date}
					editRoute={slotEditRoute}
					editUrl={slotEditUrl}
					isOpenDated={false}
					shouldShowEditLink={true}
					onClick={() =>
						trackEvent({
							[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: Number(
								product?.id,
							),
							eventName: 'Itinerary Card Edit Button Clicked',
							Type: 'Datetime',
						})
					}
					isMultiPartShow={false}
					booking={booking}
				>
					<Calendar aria-label='date and time' />
				</SelectionLayout>

				<SelectionLayout
					description={ticketDescription}
					editRoute={slotEditRoute}
					editUrl={slotEditUrl}
					shouldShowEditLink={!booking.instantCheckout}
					onClick={() =>
						trackEvent({
							[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: Number(
								product?.id,
							),
							eventName: 'Itinerary Card Edit Button Clicked',
							Type: 'Tour',
						})
					}
				>
					<Destination aria-label='tour preference' />
				</SelectionLayout>

				<Divider />
				{/* @ts-expect-error */}
				<PaxSelectionMobile showInFullPage={true} />
			</StyledContainer>
		</>
	);
};
