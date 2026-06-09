import React from 'react';
import Link from 'next/link';
import { withRouter } from 'next/router';

import Container from '@headout/aer/src/layout/Container';
import { Breadcrumb } from '@headout/eevee';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import {
	getBookingFlowRoutes,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import { getBooking, getDomainConfig, getProduct } from 'Utils/stateUtils';
import { truncateToWord } from 'Utils/stringUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getQueryObjectFromUrl,
} from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';

const STAGES = {
	PRODUCT: {
		name: 'PRODUCT',
		number: 1,
	},
	TICKETS: {
		name: 'TICKETS',
		number: 2,
	},
	PAY: {
		name: 'PAY',
		number: 3,
	},
};

type CheckoutFlowStageDisplayProps = {
	tourId: number;
	productName: string;
	host?: string;
	location: any;
	showCheckoutFlow: boolean;
	urlSlugs: any;
	isSeatmap: boolean;
	id: any;
	isCombo: any;
	query: any;
	booking: any;
	flowType: string;
	queryObject: any;
};

const CheckoutFlowStageDisplay = ({
	id,
	productName,
	location,
	showCheckoutFlow,
	urlSlugs,
	isCombo,
	query,
	booking,
	host,
	flowType,
	queryObject,
}: CheckoutFlowStageDisplayProps) => {
	const intl = useIntlAdapter();
	const { lang = 'en' } = query;

	const getStage = () => {
		const pathArray = location.href.split('/');
		return pathArray[pathArray.length - 2];
	};

	const getCurrentStage = () => {
		const stage = getStage();
		switch (stage) {
			case BOOKING_FLOW_STAGE.SVG_SELECT:
			case BOOKING_FLOW_STAGE.SVG_VARIANT:
				return STAGES.TICKETS;
			case BOOKING_FLOW_STAGE.CHECKOUT:
				return STAGES.PAY;
			default:
				return STAGES.TICKETS;
		}
	};

	const documentReferrer =
		typeof document !== 'undefined'
			? document?.referrer || `https://${host?.replace('book.', 'www.')}`
			: null;
	const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;
	const referrer = host?.includes('book.') ? documentReferrer : null;
	let productLink = referrer || urlSlugs?.[getApiString(lang)];
	let experienceName = truncateToWord(productName, 34);
	let productLinkSearchParams = new URLSearchParams(
		productLink?.split('?')[1],
	);
	let stage = BOOKING_FLOW_STAGE.SELECT;
	if (isSeatmap) {
		stage = BOOKING_FLOW_STAGE.SEATMAP_VARIANT;
	} else if (flowType === BOOKING_FLOW_TYPE.SVG) {
		stage = BOOKING_FLOW_STAGE.SVG_VARIANT;
	} else if (flowType === BOOKING_FLOW_TYPE.EXTERNAL_SEATMAP) {
		stage = BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT;
	}

	if (isCombo)
		productLinkSearchParams.set(QUERY_PARAM.VARIANT_ID, 'UNSELECTED');

	const { calculatedRoute: calculatedComboRoute } = getBookingFlowRoutes({
		id,
		query: queryObject,
		stage: BOOKING_FLOW_STAGE.SELECT,
	} as any);

	const selectPageUrl = getBookingFlowUrl({
		id,
		lang,
		stage,
		date: booking?.selectedDate,
		variantId: booking?.selectedVariantId,
		tourId: booking?.selectedTourId,
		time: booking?.selectedTime,
	});

	const handleProductPageClick = () => {
		trackEvent({
			'Tour Group ID': Number(id),
			eventName: 'Navigation Breadcrumbs Clicked',
			Type: 'Product Page',
		});
	};

	const handleSelectPageClick = () => {
		trackEvent({
			'Tour Group ID': Number(id),
			eventName: 'Navigation Breadcrumbs Clicked',
			Type: 'Select Page',
		});
	};

	return (
		<Container align='center'>
			<Breadcrumb.Root
				size='sm'
				bgTheme='light'
				scrollable={false}
				itemAs={Link}
				target='_self'
			>
				<Breadcrumb.Item
					text={`1. ${
						showCheckoutFlow
							? truncateToWord(productName, 34)
							: experienceName
					}`}
					href={`${productLink}?${productLinkSearchParams.toString()}`}
					as={'h1'}
					textVariant='emphasized'
					selected={showCheckoutFlow}
					{...(!showCheckoutFlow && {
						onClick: handleProductPageClick,
					})}
				/>
				<Breadcrumb.Item
					text={`2. ${
						isSeatmap ? intl.t('SEAT_SELECTION') : intl.t('TICKETS')
					}`}
					href={isCombo ? calculatedComboRoute : selectPageUrl}
					selected={getCurrentStage() === STAGES.TICKETS}
					textVariant='emphasized'
					onClick={handleSelectPageClick}
				/>
				<Breadcrumb.Item
					text={`3. ${intl.t('CPCB_CONFIRM_N_PAY')}`}
					href={'#'}
					selected={true}
					textVariant={
						getCurrentStage() === STAGES.PAY
							? 'emphasized'
							: 'normal'
					}
				/>
			</Breadcrumb.Root>
		</Container>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const product = getProduct(state, ownProps.id);
	const isCombo = product.flowType === BOOKING_FLOW_TYPE.COMBO;
	const queryObject = getQueryObjectFromUrl(asPath);

	return {
		showCheckoutFlow: getDomainConfig(state)?.['showCheckoutFlow'],
		query,
		location,
		isCombo,
		booking: getBooking(state, ownProps.id),
		flowType: product?.flowType,
		queryObject,
	};
};

const ConnectedCheckoutFlowStageDisplay = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	return <CheckoutFlowStageDisplay {...ownProps} {...stateProps} />;
};

export default withRouter(
	ConnectedCheckoutFlowStageDisplay,
) as React.ComponentType<
	Pick<
		CheckoutFlowStageDisplayProps,
		'id' | 'location' | 'productName' | 'host' | 'urlSlugs'
	>
>;
