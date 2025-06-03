import React, { useEffect, useState } from 'react';
import { connect, useDispatch } from 'react-redux';
import { withRouter } from 'next/router';
import noop from 'lodash/noop';

import { Button } from '@headout/eevee';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { getRoutingInfo, isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import {
	checkIfMultiVariantComboProduct,
	hasComboVariants,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getProduct,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import { removeAllRecommendationBookingStore } from 'Actions/booking';

import {
	ANALYTICS_FLOW_TYPE,
	DEVICE_TYPE,
	F1_EXPERIENCE_DATE_MAP,
	GIF_LOADER_WHITE_BG_URL,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

type ContentBookButtonElementsProps = {
	product?: any;
	booking?: any;
	location?: any;
	params?: any;
	selectedVariantId?: any;
	setLoaderView?: (arg: boolean) => void;
	handleNextStepModalClick?: (...args: any[]) => any;
	scrollToVariantSection?: (...args: any[]) => any;
	inventoryData?: any;
	preload?: (url: string) => Promise<void>;
};

const ContentBookButtonElements = ({
	booking,
	product,
	selectedVariantId,
	scrollToVariantSection,
	handleNextStepModalClick,
	params,
	setLoaderView,
	inventoryData,
	preload,
}: ContentBookButtonElementsProps) => {
	const dispatch = useDispatch();
	const [isLoading, setLoading] = useState(false);

	const isProductAvailable = () => {
		const { listingPrice } = product;
		return Boolean(listingPrice);
	};

	const handleCTAClick = () => {
		let flowType;
		const isMultiVariantCombo = checkIfMultiVariantComboProduct(product);
		if (!(isMultiVariantCombo && !selectedVariantId) && !inventoryData) {
			setLoading(true);
			return;
		}
		const isOpenDated = isTourGroupOpenDated(product);
		if (isOpenDated) {
			flowType = hasMultipleAvailableVariants(product)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		}
		trackEvent({
			eventName: 'Check Availability Clicked',
			'Experience Date': null,
			...getExperiencePageEventCommonProperties(product),
			...(isOpenDated && { 'Flow Type': flowType }),
		});
		const productAvailable = isProductAvailable();
		dispatch(removeAllRecommendationBookingStore(product?.id));
		switch (true) {
			case !!handleNextStepModalClick:
				handleNextStepModalClick?.();
				break;
			case isMultiVariantCombo && !selectedVariantId:
				scrollToVariantSection?.();
				break;
			case productAvailable:
				routeToBookingFlow();
				break;
			default:
				break;
		}
	};

	const getFinalBookingUrl = (bookingUrl: string) => {
		const { id } = product;
		const { protocol, host } = window.location;
		const f1ExperienceDate =
			F1_EXPERIENCE_DATE_MAP[
				String(id) as keyof typeof F1_EXPERIENCE_DATE_MAP
			];
		const urlWithHost = `${protocol}//${host}${bookingUrl}`;

		if (f1ExperienceDate) {
			const urlObject = new URL(urlWithHost);
			urlObject.searchParams.set('date', f1ExperienceDate);
			return urlObject.toString();
		}

		return urlWithHost;
	};

	const routeToBookingFlow = () => {
		setLoaderView?.(true);
		setLoading(true);

		const { pathname, queryString } = getRoutingInfo({
			id: product?.id,
			booking,
			validSelectionInfo: {
				lang: params.lang,
			},
			product,
			deviceType: DEVICE_TYPE.MOBILE,
		});

		// Workaround regarding TS Location type: Open issue: https://github.com/microsoft/TypeScript/issues/48949
		const windowInstance: Window = window;
		windowInstance.location = getFinalBookingUrl(
			`${pathname}${queryString}`,
		);
	};

	const getCtaText = () => {
		const isMultiVariantCombo = checkIfMultiVariantComboProduct(product);
		const isOpenDated = isTourGroupOpenDated(product);

		switch (true) {
			case !isProductAvailable():
				return strings.CMN_UNAVAILABLE;
			case isOpenDated && !hasComboVariants(product):
				return strings.CBB_BOOK_NOW;
			case isMultiVariantCombo && !selectedVariantId:
				return strings.CBB_CHECK_AVAIL;
			default:
				return isMultiVariantCombo
					? strings.NEXT
					: strings.CBB_CHECK_AVAIL;
		}
	};

	useEffect(() => {
		// preload the gif loader to avoid start loading it when the user clicks the button, sometimes it gif might appear static as it couldn't load and render fast enough
		preload?.(GIF_LOADER_WHITE_BG_URL);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (isLoading && inventoryData) {
			setLoading(false);
			handleCTAClick();
		}
	}, [isLoading, inventoryData]);

	useEffect(() => {
		const pageShownEvent = (event: PageTransitionEvent) => {
			const isHistoryTraversal =
				event.persisted || window.performance?.navigation?.type === 2;

			if (isHistoryTraversal) {
				setLoading(false);
				setLoaderView?.(false);
			}
		};

		/* For product page, in case the page is fetched from browser's cache, 
		we need to set it to its intial state. */
		window.removeEventListener('pageshow', pageShownEvent);

		return () => {
			window.addEventListener('pageshow', pageShownEvent);
		};
	}, [setLoaderView]);

	const buttonState = isLoading
		? 'loading'
		: !isProductAvailable()
		? 'disabled'
		: 'default';
	return (
		<div className='btn-wrapper'>
			<Button
				as={'button'}
				primaryText={getCtaText()}
				state={buttonState}
				onClick={isProductAvailable() ? handleCTAClick : noop}
				data-qa-marker='qaid-tour-CTA-button'
			/>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	return {
		product: getProduct(state, id),
		booking: getBooking(state, id),
		location: ownProps.router,
		params: ownProps.router.query,
		selectedVariantId: getSelectedVariantId(state, String(id)),
		inventoryData: getCalendarInventories(state, id),
		preload: ownProps.router?.preload,
	};
};

const ContentBookButton = withRouter(
	connect(mapStateToProps)(ContentBookButtonElements),
);

export default ContentBookButton;
