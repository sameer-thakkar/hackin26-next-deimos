import React, { useEffect } from 'react';
import Router, { withRouter } from 'next/router';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';
import {
	getBooking,
	getCheckoutMetadataById,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import PageLoader from 'Components/common/pageLoader';
import TourDetailsSelection from 'Components/desktop/tourDetailsSelection';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import {
	getTourSelectionState,
	triggerSelectPageEvents,
} from 'Utils/bookingUtils';
import {
	getQueryObjectFromUrl,
	getSanitizedTourPaxQuery,
	removePageQuery,
} from 'Utils/urlUtils';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	NOTIFY_TOAST_TYPES,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import BookingCardCheckout from 'Containers/desktop/bookingCardCheckout';
import { strings } from 'Constants/strings';
import { validateTourPaxSelections } from 'Utils/validationUtils';
import { notify } from 'Components/common/notify';
import BookPageBanner from 'Components/common/bookPageBanner';
import { trackBookingFlowCTAClick, trackPageLoaded } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoutes,
} from 'Utils/bookingFlowUtils';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import {
	getBreakupObject,
	getCurrency,
	getPricePayable,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';
import fonts from 'Static/typography/fonts';
import Conditional from 'Components/common/conditional';
import { EN } from 'Static/labels/english';
import { getBookPageInstructions } from 'Utils/productUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import { getCheckoutMetadataRequestObject } from 'Utils/checkoutScreenUtils';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

const ComboSelectScreenWrapper = styled.div``;

const PageWrapper = styled.div`
	width: 120rem;
	margin: 0 auto;
	display: flex;
`;

const TourSelections = styled.div`
	margin: ${({ hasBookPageInstructions }) =>
		hasBookPageInstructions ? '4rem 0 2rem' : '3.2rem 0 2rem'};
`;

const NextButton = styled.button`
	width: 40rem;
	padding: 1.6rem 0;
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	font-family: ${fonts.HALYARD.DISPLAY};
	background-color: ${({ deactivated }) =>
		deactivated ? colors.GREY_DS.G5 : colors.PURPS};
	color: ${colors.WHITE};
	border-radius: 4px;
	cursor: pointer;
`;

const SidebarWrapper = styled.div`
	width: 100%;
	margin-top: 3.2rem;
	margin-left: 2.4rem;
`;

const TotalPayable = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	font-family: ${fonts.HALYARD.DISPLAY};
	margin-bottom: 4.8rem;
`;

const ComboSelectScreen = ({
	pricing,
	product,
	booking,
	router,
	domainConfig,
	checkoutMetadata,
	onFetchCheckoutMetadata,
}) => {
	const [pageLoadTracked, setPageLoaded] = React.useState(false);
	const { couponCode } = router.query;

	const [showPromoBanner, setShowPromoBanner] = React.useState(!!couponCode);
	const closePromoBanner = () => {
		setShowPromoBanner(false);
	};

	useEffect(() => {
		const checkoutMetadatRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadatRequestObject });
	}, [booking, onFetchCheckoutMetadata, pricing]);

	useEffect(() => {
		removePageQuery(QUERY_PARAM.EDIT_VARIANT_ID);
	}, []);

	useEffect(() => {
		if (!pricing || !product || !booking) return;

		setPageLoaded(true);

		if (!pageLoadTracked)
			trackPageLoaded({
				pageType: PAGE_TYPE.SELECT,
				'Flow Type': ANALYTICS_FLOW_TYPE.COMBO,
			});
	}, [pricing, product, booking, pageLoadTracked]);

	useEffect(() => {
		if (!pricing || !product) return;

		const { listingPrice } = product;

		if (!listingPrice) return;

		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing, product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;

		triggerSelectPageEvents({
			flowType,
			finalPrice,
			currencyCode,
			toursCount,
			id,
			hasCurrencyParam: router.query?.currencyCode,
			mbName,
		});
	}, [pricing, product]);

	if (!pricing || !product || !booking) {
		return <PageLoader />;
	}

	const { id } = product;
	const { tourIds } = pricing;

	// early return if tour details section is not ready.
	if (!pricing?.sortedInventoryDatesByTour?.[tourIds?.[0]]?.length)
		return <PageLoader />;

	const breakup = getBreakupObject(booking);
	let totalPayable;
	if (breakup) {
		totalPayable = formatPrice(
			getPricePayable(breakup),
			getCurrency(breakup),
		);
	}
	const hasInvalidSelections = () => {
		return tourIds.some(tourId => {
			const selectionState = getTourSelectionState(booking, tourId);

			if (!selectionState) return true;

			const { tourSelectionMap, tourGroupSize } = selectionState;
			return !validateTourPaxSelections(tourSelectionMap, tourGroupSize);
		});
	};

	const handleNextClick = () => {
		if (hasInvalidSelections()) {
			notify.show(
				strings.CP_VALIDATION_TEXT.SINGULAR,
				NOTIFY_TOAST_TYPES.ERROR,
				5000,
			);
			return;
		}

		trackBookingFlowCTAClick({
			label: EN.PROCEED_TO_PAYMENT,
			tgid: id,
			flowType: getAnalyticsFlowType(pricing),
		});

		const url = window?.location.href || Router.asPath;
		const currentQuery = getQueryObjectFromUrl(url);

		const query = tourIds.reduce((query, tourId) => {
			const selectionState = getTourSelectionState(booking, tourId);

			if (!selectionState) return query;

			const {
				selectedTourDate,
				selectedTourTime,
				tourSelectionMap,
				tourGroupSize,
			} = selectionState;
			const dateQueryParam = `${[QUERY_PARAM.DATE]}.${tourId}`;
			const timeQueryParam = `${[QUERY_PARAM.TIME]}.${tourId}`;
			const people = {
				selectionMap: tourSelectionMap,
				groupSize: tourGroupSize,
			};

			return {
				...query,
				[dateQueryParam]: selectedTourDate,
				[timeQueryParam]: selectedTourTime,
				...getSanitizedTourPaxQuery(people, tourId),
			};
		}, currentQuery);
		const { lang } = Router.query;
		const {
			calculatedRoute: checkoutLink,
			calculatedPagesRoute: checkoutRoute,
		} = getBookingFlowRoutes({
			id,
			lang,
			query,
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
		});
		Router.push(checkoutRoute, checkoutLink);
	};

	const tourLevelSelections = tourIds.map((tourId, index) => (
		<TourDetailsSelection
			id={id}
			tourId={tourId}
			key={tourId}
			pricing={pricing}
			index={index}
			booking={booking}
			paxSelectionInfo={getPaxSelectionDataByTourId({
				checkoutMetadata,
				tourId,
			})}
		/>
	));

	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;

	return (
		<ComboSelectScreenWrapper>
			<BookingFlowHeader />
			<PageWrapper>
				<div>
					{hasBookPageInstructions && (
						<BookPageBanner markdown={bookPageInstructions} />
					)}

					<TourSelections
						hasBookPageInstructions={hasBookPageInstructions}
					>
						<Conditional if={showPromoBanner}>
							<PromoBanner
								bannerNotification={
									strings.CPCD_PROMO_CODE_APPLIED
								}
								isComboSelectScreen={true}
								onClickCloseBanner={closePromoBanner}
							/>
						</Conditional>
						{tourLevelSelections}
						<Conditional if={totalPayable}>
							<TotalPayable>
								{strings.CP_TOTAL_PAYABLE}: {totalPayable}
							</TotalPayable>
						</Conditional>
						<NextButton
							data-qa-marker='next-button'
							onClick={handleNextClick}
							deactivated={hasInvalidSelections()}
						>
							{strings.PROCEED_TO_PAYMENT}
						</NextButton>
					</TourSelections>
				</div>
				<SidebarWrapper>
					<BookingCardCheckout
						onBookNowClick={handleNextClick}
						bookButtonText={strings.PROCEED_TO_PAYMENT}
						hasInvalidComboSelections={hasInvalidSelections()}
						isOnSelectPage
					/>
				</SidebarWrapper>
			</PageWrapper>
		</ComboSelectScreenWrapper>
	);
};

ComboSelectScreen.propTypes = {
	product: PropTypes.object,
	pricing: PropTypes.object,
	booking: PropTypes.object,
	setTime: PropTypes.func.isRequired,
	host: PropTypes.string.isRequired,
};

const mapDispatchToProps = {
	onFetchCheckoutMetadata: fetchCheckoutMetadata,
};

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	return {
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		booking: getBooking(state, id),
		host: getHost(state),
		domainConfig: getDomainConfig(state),
		checkoutMetadata: getCheckoutMetadataById({
			state,
			id,
		}),
	};
};

const ComboSelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(ComboSelectScreen),
);

export default ComboSelectPage;
