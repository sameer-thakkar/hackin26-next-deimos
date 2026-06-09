import React, { useEffect, useState } from 'react';
import { withRouter } from 'next/router';
import { noop } from 'lodash-es';

import { Button } from '@headout/eevee';

import { buildExpClickTrackingProps } from 'Components/common/contentBookButton/helper';
import { useCtaExperiment } from 'Components/common/contentBookButton/useCtaExperiment';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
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
import { isSomeCalendarDateScarce } from 'Utils/scarcityBoosters/common';
import {
	getBooking,
	getCalendarInventories,
	getProduct,
	getSelectedVariantId,
	isBot as selectIsBot,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { removeAllRecommendationBookingStore } from 'Actions/booking';

import {
	ANALYTICS_FLOW_TYPE,
	DEVICE_TYPE,
	F1_EXPERIENCE_DATE_MAP,
} from 'Constants/constants';

type ContentBookButtonElementsProps = {
	isBot?: boolean;
	id?: string | number;
	product?: any;
	booking?: any;
	location?: any;
	params?: any;
	selectedVariantId?: any;
	setLoaderView?: (arg: boolean) => void;
	handleNextStepModalClick?: false | ((...args: any[]) => any);
	scrollToVariantSection?: (...args: any[]) => any;
	inventoryData?: any;
	showLoader?: boolean;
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
	showLoader = false,
	isBot = false,
}: ContentBookButtonElementsProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const [isLoading, setLoading] = useState(false);

	const isProductAvailable = () => {
		return Boolean(product?.listingPrice);
	};

	const isMultiVariantCombo = checkIfMultiVariantComboProduct(product);
	const isOpenDated = isTourGroupOpenDated(product);
	const hasComboVariantsForCta = hasComboVariants(product);

	const {
		normalizedLang,
		isCtaExperimentPending,
		isExperimentCopy,
		primaryLabel,
		ctaCopyBucket,
	} = useCtaExperiment({
		lang: params?.lang,
		isBot,
		isOpenDated,
		hasComboVariants: hasComboVariantsForCta,
		isProductAvailable: isProductAvailable(),
		isMultiVariantCombo,
		selectedVariantId,
	});

	const getCtaCopyClickTrackingProps = () =>
		buildExpClickTrackingProps({
			normalizedLang,
			ctaCopyBucket,
			isExperimentCopy,
			primaryLabel,
		});

	const handleCTAClick = () => {
		if (!booking || !product) {
			return;
		}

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
			isScarce: isSomeCalendarDateScarce(
				inventoryData?.inventoryMap ?? {},
			),
			...getExperiencePageEventCommonProperties(product),
			...(isOpenDated && { 'Flow Type': flowType }),
			...getCtaCopyClickTrackingProps(),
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

	if (!booking || !product) return null;

	let buttonState: 'loading' | 'disabled' | 'default';

	switch (true) {
		case isCtaExperimentPending || showLoader || isLoading:
			buttonState = 'loading';
			break;
		case !isProductAvailable():
			buttonState = 'disabled';
			break;
		default:
			buttonState = 'default';
			break;
	}
	return (
		<div className='btn-wrapper'>
			<Button
				as='button'
				width='100%'
				primaryText={primaryLabel}
				state={buttonState}
				onClick={isProductAvailable() ? handleCTAClick : noop}
				data-qa-marker='qaid-tour-CTA-button'
			/>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id: routeId } = ownProps.router.query;
	const id = routeId || ownProps.id || ownProps.product?.id;
	const params = {
		...ownProps.params,
		...ownProps.router.query,
		id,
	};

	return {
		product: getProduct(state, id) || ownProps.product,
		booking: getBooking(state, id),
		location: ownProps.router,
		params,
		selectedVariantId: getSelectedVariantId(state, String(id)),
		isBot: selectIsBot(state),
		inventoryData:
			getCalendarInventories(state, id) || ownProps.inventoryData,
	};
};

const ConnectedContentBookButton = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<ContentBookButtonElements
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
};

const ContentBookButton = withRouter(
	ConnectedContentBookButton,
) as React.ComponentType<ContentBookButtonElementsProps>;

export default ContentBookButton;
