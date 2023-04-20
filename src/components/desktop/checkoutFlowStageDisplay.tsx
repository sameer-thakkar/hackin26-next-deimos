import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import {
	Container,
	ContainerItem,
	Icon,
	TextBlock as Text,
	// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
} from '@headout/aer';

import { trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowUrl,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import { getBooking, getDomainConfig, getPricing } from 'Utils/stateUtils';
import { truncateToWord } from 'Utils/stringUtils';
import { getApiString, getLocationObjectFromRouter } from 'Utils/urlUtils';

import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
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
	isSeatmap,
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
	const referrer = host?.includes('book.') ? documentReferrer : null;
	let productLink = referrer || urlSlugs?.[getApiString(lang)];
	let experienceName = truncateToWord(productName, 34);
	let productLinkSearchParams = new URLSearchParams(
		productLink?.split('?')[1],
	);
	if (isCombo)
		productLinkSearchParams.set(QUERY_PARAM.VARIANT_ID, 'UNSELECTED');
	const selectPageUrl = getBookingFlowUrl({
		id,
		lang,
		stage: BOOKING_FLOW_STAGE.SELECT,
		date: booking?.selectedDate,
		variantId: booking?.selectedVariantId,
		tourId: booking?.selectedTourId,
	});

	return (
		<Container align='center'>
			<ContainerItem>
				{showCheckoutFlow ? (
					<Text
						color={colors.GREY_DS.G3}
						tailwind={'cursor-pointer'}
						typeSetLabel={
							isSeatmap
								? TYPE_LABELS.UI_LABEL_REGULAR
								: TYPE_LABELS.UI_LABEL_SMALL
						}
						className='block'
					>
						1. {truncateToWord(productName, 34)}
					</Text>
				) : (
					<a
						href={`${productLink}?${productLinkSearchParams.toString()}`}
						onClick={() => sendAnalyticsEvent('Product Page')}
					>
						<Text
							color={colors.GREY_DS.G3}
							tailwind={'cursor-pointer hover:underline'}
							typeSetLabel={
								isSeatmap
									? TYPE_LABELS.UI_LABEL_REGULAR
									: TYPE_LABELS.UI_LABEL_SMALL
							}
							className='block'
						>
							1. {experienceName}
						</Text>
					</a>
				)}
			</ContainerItem>
			<ContainerItem tailwind='ml-2 mr-2'>{chevronIcon}</ContainerItem>
			<ContainerItem>
				<a
					href={selectPageUrl}
					onClick={() => sendAnalyticsEvent('Select Page')}
				>
					<Text
						color={colors.GREY_DS.G3}
						tailwind={'cursor-pointer hover:underline'}
						typeSetLabel={
							isSeatmap
								? TYPE_LABELS.UI_LABEL_REGULAR
								: TYPE_LABELS.UI_LABEL_SMALL
						}
						className='block'
					>
						2. {strings.TICKETS}
					</Text>
				</a>
			</ContainerItem>
			<ContainerItem tailwind='ml-2 mr-2'>{chevronIcon}</ContainerItem>
			<ContainerItem>
				<Text
					color={
						getCurrentStage() === STAGES.PAY
							? colors.GREY_DS.G3
							: colors.GREY_DS.G4a
					}
					typeSetLabel={
						isSeatmap
							? TYPE_LABELS.UI_LABEL_REGULAR
							: TYPE_LABELS.UI_LABEL_SMALL
					}
					className='block'
				>
					{strings.CPCB_CONFIRM_N_PAY}
				</Text>
			</ContainerItem>
		</Container>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const pricing = getPricing(state, ownProps.id);
	const { variantId: selectedVariantId } = query;
	const isCombo = isComboVariant(pricing, selectedVariantId);
	const isSeatmap =
		// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
		getAnalyticsFlowType(pricing) === ANALYTICS_FLOW_TYPE.HIFI_SEATMAP;

	return {
		showCheckoutFlow: getDomainConfig(state)?.['showCheckoutFlow'],
		query,
		location,
		isCombo,
		booking: getBooking(state, ownProps.id),
		isSeatmap,
	};
};

export default withRouter(
	connect(mapStateToProps, null)(CheckoutFlowStageDisplay),
);
