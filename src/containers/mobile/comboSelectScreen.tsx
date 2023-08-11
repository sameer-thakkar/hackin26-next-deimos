import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import PageLoader from 'Components/common/pageLoader';
import BookingSummaryCard from 'Components/mobile/bookingSummaryCard';
import TourDetailsSelection from 'Components/mobile/tourDetailsSelection';

import { trackBookingFlowCTAClick, trackPageLoaded } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoutes,
} from 'Utils/bookingFlowUtils';
import {
	getTourSelectionState,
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
import {
	getQueryObjectFromUrl,
	getSanitizedTourPaxQuery,
	removePageQuery,
} from 'Utils/urlUtils';
import { validateTourPaxSelections } from 'Utils/validationUtils';

import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const TourSelections = styled.div`
	padding: 2.4rem 2.4rem 0;
	border-bottom: 1px solid ${colors.GREY.E2};
	margin-bottom: 2.4rem;
`;

const ComboHeading = styled.div`
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	margin-bottom: 3.2rem;
`;

const ButtonWrapper = styled.div`
	width: 100%;
	position: ${props =>
		(props as any).hasValidSelections ? 'fixed' : 'static'};
	bottom: 0;
	left: 0;
	background: ${colors.WHITE};
	padding: 1.4rem 2.4rem;
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
	z-index: 5;
`;

const NextButton = styled.button`
	width: 100%;
	padding: 1.5rem 0;
	font-family: ${fonts.HALYARD.DISPLAY};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	background-color: ${props =>
		props.disabled ? colors.GREY_DS.G5 : colors.PURPS};
	color: ${colors.WHITE};
	border-radius: 0.8rem;
	box-shadow: ${props =>
		props.disabled
			? `0 8px 15px ${colors.GREY_DS.G5}`
			: '0 8px 15px rgba(128, 0, 255, 0.3)'};
	cursor: pointer;
`;

const SummaryCardWrapper = styled.div`
	margin-bottom: 7.2rem;
	padding-bottom: 4rem;
`;

const SummaryHeading = styled.div`
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	margin-bottom: 0.8rem;
	padding: 0 2.4rem;
`;

const ComboSelectScreen = ({
	pricing,
	product,
	booking,
	router,
	domainConfig,
}: any) => {
	const [pageLoadTracked, setPageLoaded] = React.useState(false);

	useEffect(() => {
		removePageQuery(QUERY_PARAM.EDIT_VARIANT_ID);
	}, []);

	useEffect(() => {
		if (!pricing || !product) return;

		const { listingPrice, livePricingSupported } = product;

		if (!listingPrice) return;

		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		triggerSelectPageEvents({
			flowType: ANALYTICS_FLOW_TYPE.COMBO,
			finalPrice,
			currencyCode,
			toursCount,
			id,
			hasCurrencyParam: router?.query?.currencyCode,
			mbName,
			isLivePricingEnabled,
		});
	}, [pricing, product]);

	useEffect(() => {
		if (!pricing || !product || !booking) return; // pageLoader condition.
		if (!pageLoadTracked) {
			trackPageLoaded({
				pageType: PAGE_TYPE.SELECT,
				'Flow Type': getAnalyticsFlowType(product),
			});
			setPageLoaded(true);
		}
	}, [pageLoadTracked, pricing, product, booking]);

	const [hasValidSelections, toggleSelectionValidity] = React.useState(false);

	const validateSelections = React.useCallback(
		() =>
			pricing?.tourIds.every((tourId: any) => {
				const selectionState = getTourSelectionState(booking, tourId);

				if (!selectionState) return false;

				const {
					selectedTourDate,
					selectedTourTime,
					tourSelectionMap,
					tourGroupSize,
				} = selectionState;

				return (
					selectedTourDate &&
					selectedTourTime &&
					validateTourPaxSelections(tourSelectionMap, tourGroupSize)
				);
			}),
		[booking, pricing?.tourIds],
	);

	useEffect(() => {
		if (validateSelections()) {
			toggleSelectionValidity(true);
		} else {
			toggleSelectionValidity(false);
		}
	}, [validateSelections]);

	if (!pricing || !product || !booking) {
		return <PageLoader />;
	}

	const { id } = product;
	const { tourIds, tourMap } = pricing;

	// early return if tour details section is not ready.
	if (!pricing?.sortedInventoryDatesByTour?.[tourIds?.[0]]?.length)
		return <PageLoader />;

	const handleButtonClick = () => {
		if (!hasValidSelections) {
			return;
		}

		trackBookingFlowCTAClick({
			label: EN.PROCEED_TO_PAYMENT,
			tgid: id,
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
			flowType: getAnalyticsFlowType(product),
		});

		const { lang } = Router.query;
		const url = window?.location.href || Router.asPath;
		const currentQuery = getQueryObjectFromUrl(url);
		// @ts-expect-error TS(6133): 'queryObj' is declared but its value is never read... Remove this comment to see the full error message
		const query = tourIds.reduce((queryObj, tourId) => {
			const selectionState = getTourSelectionState(booking, tourId);
			const {
				selectedTourDate,
				selectedTourTime,
				tourSelectionMap,
				tourGroupSize,
			} = selectionState;
			const people = {
				selectionMap: tourSelectionMap,
				groupSize: tourGroupSize,
			};
			const dateQueryParam = `${[QUERY_PARAM.DATE]}.${tourId}`;
			const timeQueryParam = `${[QUERY_PARAM.TIME]}.${tourId}`;
			return {
				...currentQuery,
				[dateQueryParam]: selectedTourDate,
				[timeQueryParam]: selectedTourTime,
				...getSanitizedTourPaxQuery(people, tourId),
			};
		}, currentQuery);
		const {
			calculatedRoute: checkoutLink,
			calculatedPagesRoute: checkoutRoute,
			// @ts-expect-error TS(2345): Argument of type '{ id: any; lang: string | string... Remove this comment to see the full error message
		} = getBookingFlowRoutes({
			id,
			lang,
			query,
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
		});
		Router.push(checkoutRoute, checkoutLink);
	};

	return (
		<>
			<TourSelections>
				<ComboHeading>{strings.PLAN_YOUR_COMBO}</ComboHeading>
				{tourIds.map((tourId: any, index: any) => (
					<TourDetailsSelection
						id={id}
						key={tourId}
						tourId={tourId}
						tourNumber={index + 1}
						tour={tourMap?.[String(tourId)]?.[0]}
						pricing={pricing}
						product={product}
						selectionState={getTourSelectionState(booking, tourId)}
					/>
				))}
			</TourSelections>
			<SummaryCardWrapper>
				<SummaryHeading>{strings.COMBO_SUMMARY}</SummaryHeading>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<BookingSummaryCard isCombo isOnSelectPage />
			</SummaryCardWrapper>
			{/* @ts-expect-error TS(2769): No overload matches this call. */}
			<ButtonWrapper hasValidSelections={hasValidSelections}>
				<NextButton
					data-qa-marker='next-button'
					disabled={!hasValidSelections}
					onClick={handleButtonClick}
				>
					{strings.PROCEED_TO_PAYMENT}
				</NextButton>
			</ButtonWrapper>
		</>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	pricing: getPricing(state, ownProps.router.query.id),
	product: getProduct(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
	host: getHost(state),
	domainConfig: getDomainConfig(state),
});

const ComboSelectPage = withRouter(connect(mapStateToProps)(ComboSelectScreen));

export default ComboSelectPage;
