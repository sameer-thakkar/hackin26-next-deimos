import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';

import Icon from '@headout/aer/src/atoms/Icon';
import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';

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

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import chevron from 'Static/svg/desktop/chevron.svg';
import chevronGallery from 'Static/svg/desktop/chevron-gallery.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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
	location: any;
	host?: string;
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
	location,
	productName,
	showCheckoutFlow,
	urlSlugs,
	isCombo,
	query,
	booking,
	host,
	flowType,
	queryObject,
}: CheckoutFlowStageDisplayProps) => {
	const { lang = 'en' } = query;

	const getStage = () => {
		const pathArray = location.href.split('/');
		return pathArray[pathArray.length - 1];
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

	const chevronIcon = (
		<Icon
			src={getCurrentStage() === STAGES.PAY ? chevron : chevronGallery}
			height={1.5}
			width={1.5}
			alt=''
		/>
	);

	const sendAnalyticsEvent = (type: any) => {
		trackEvent({
			'Tour Group ID': Number(id),
			eventName: 'Navigation Breadcrumbs Clicked',
			Type: type,
		});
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

	return (
		<Container align='center'>
			<ContainerItem>
				{showCheckoutFlow ? (
					<Text
						color={colors.GREY_DS.G2}
						tailwind={'cursor-pointer'}
						typeSetLabel={
							isSeatmap
								? TYPE_LABELS.UI_LABEL_REGULAR
								: TYPE_LABELS.UI_LABEL_SMALL
						}
						className='block'
						as='h1'
					>
						1. {truncateToWord(productName, 34)}
					</Text>
				) : (
					<a
						href={`${productLink}?${productLinkSearchParams.toString()}`}
						onClick={() => sendAnalyticsEvent('Product Page')}
					>
						<Text
							color={colors.GREY_DS.G2}
							tailwind={'cursor-pointer hover:underline'}
							typeSetLabel={
								isSeatmap
									? TYPE_LABELS.UI_LABEL_REGULAR
									: TYPE_LABELS.UI_LABEL_SMALL
							}
							className='block'
							as='h1'
						>
							1. {experienceName}
						</Text>
					</a>
				)}
			</ContainerItem>
			<ContainerItem tailwind='ml-2 mr-2'>{chevronIcon}</ContainerItem>
			<ContainerItem>
				<Link
					href={isCombo ? calculatedComboRoute : selectPageUrl}
					onClick={() => sendAnalyticsEvent('Select Page')}
				>
					<Text
						color={colors.GREY_DS.G2}
						tailwind={'cursor-pointer hover:underline'}
						typeSetLabel={
							isSeatmap
								? TYPE_LABELS.UI_LABEL_REGULAR
								: TYPE_LABELS.UI_LABEL_SMALL
						}
						className='block'
					>
						2.{' '}
						{isSeatmap ? strings.SEAT_SELECTION : strings.TICKETS}
					</Text>
				</Link>
			</ContainerItem>
			<ContainerItem tailwind='ml-2 mr-2'>{chevronIcon}</ContainerItem>
			<ContainerItem>
				<Text
					color={
						getCurrentStage() === STAGES.PAY
							? colors.GREY_DS.G2
							: colors.GREY_DS.G3
					}
					typeSetLabel={
						isSeatmap
							? TYPE_LABELS.UI_LABEL_REGULAR
							: TYPE_LABELS.UI_LABEL_SMALL
					}
					className='block'
				>
					3. {strings.CPCB_CONFIRM_N_PAY}
				</Text>
			</ContainerItem>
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

export default withRouter(
	connect(mapStateToProps, null)(CheckoutFlowStageDisplay),
);
