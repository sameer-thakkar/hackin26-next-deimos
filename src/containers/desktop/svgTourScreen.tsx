/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'ouib... Remove this comment to see the full error message
import exitIntentDetector from 'ouibounce';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Calendar from 'Containers/common/calendar';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
import RenderOneOf from 'Components/common/renderOneOf';
import ImageModal from 'Components/desktop/imageModal';
import TitleSelectScreen from 'Components/desktop/titleSelectScreen';

import { trackDateSelected, trackPageLoaded } from 'Utils/analytics';
import {
	checkIfBahrainGrandPrixProduct,
	checkIfGrandPrixProduct,
	checkIfSaudiGrandPrixProduct,
	getAnalyticsFlowType,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import {
	getExitIntentPopupProps,
	getOnMouseExitBehaviourConfig,
} from 'Utils/exitIntentExperimentUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getBookPageInstructions, getTourCityCode } from 'Utils/productUtils';
import {
	getBooking,
	getDomainConfig,
	getHost,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { GRAND_PRIX, PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import DateSelector from './dateSelector';
import SvgTourWrapper from './svgTourWrapper';
import TimeSelectorWrapper from './timeSelectorWrapper';

const SvgTourScreenWrapper = styled.div`
	.tour-wrap {
		max-width: 75rem;
		margin: 0 auto;
		padding-top: 1.25rem;
	}
`;

const DateTimeWrapper = styled.div`
	margin: ${({
		// @ts-expect-error TS(2339): Property 'hasBookPageInstructions' does not exist ... Remove this comment to see the full error message
		hasBookPageInstructions,
	}) =>
		hasBookPageInstructions ? '1.875rem 0 2.25rem' : '3.125rem 0 2.25rem'};

	.date-time-content {
		display: flex;
		align-content: flex-start;
		max-width: 75rem;
		margin: 0 auto;
		padding: 0.625rem 0.625rem 0 0;

		.date-wrap,
		.time-wrap {
			margin-right: 1.5rem;
			position: relative;
		}
	}

	.date-selection-wrapper {
		margin-top: 0 !important;
	}

	.date-selection-button {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}

	.dropdown-div {
		background: ${colors.WHITE} !important;

		svg {
			width: 1rem !important;
			height: 1rem !important;
			fill: ${colors.WHITE} !important;
		}
	}

	.list {
		.list-item {
			height: unset !important;
			border: none;
		}
	}

	.time-selector-wrapper {
		.time-list {
			margin-top: 0;
		}
	}
`;

const BannerWrapper = styled.div`
	margin: 1.25rem auto 0;
	max-width: 75rem;

	img {
		width: 100%;
		max-width: 75rem;
		height: 100%;
	}
`;

type SvgTourScreenProps = {
	id?: string;
	product?: any;
	pricing?: any;
	booking?: any;
	host?: string;
	domainConfig?: any;
	router?: any;
};

type SvgTourScreenState = any;

class SvgTourScreen extends React.Component<
	SvgTourScreenProps,
	SvgTourScreenState
> {
	state = {
		isExitIntentPopupOpen: false,
		pageLoadTracked: false,
		isCalendarOpen: false,
	};

	componentDidMount = () => {
		const { id, router, product, pricing, domainConfig, booking } =
			this.props;
		const { listingPrice, livePricingSupported } = product;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const { tours } = pricing;
		const toursCount = tours?.length;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		if (!booking?.selectedDate) {
			this.setState({
				isCalendarOpen: true,
			});
		}

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName,
			isLivePricingEnabled,
		});
		if (pricing && product) {
			if (!pricing || !product) return; // pageLoader condition.

			this.setState({ pageLoadTracked: true });
			if (!this.state.pageLoadTracked) {
				trackPageLoaded({
					[ANALYTICS_PROPERTIES.TGID]: Number(id),
					[ANALYTICS_PROPERTIES.FLOW_TYPE]:
						getAnalyticsFlowType(product),
					[ANALYTICS_PROPERTIES.MB_NAME]:
						domainConfig.name === 'Headout'
							? null
							: domainConfig.name,
					pageType: PAGE_TYPE.SELECT,
				});
			}
		}
		exitIntentDetector(false, getOnMouseExitBehaviourConfig(this));
	};

	toggleCalendar = (state: boolean) => {
		this.setState({
			isCalendarOpen: state,
		});
	};

	trackDateSelected = ({ date, tourId, id }: any) => {
		// @ts-expect-error TS(2339): Property 'citiesMap' does not exist on type 'Reado... Remove this comment to see the full error message
		const { citiesMap, product } = this.props;
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
		trackDateSelected({
			flowType: getAnalyticsFlowType(product),
			date,
			tgid: id,
			tourId,
			leadingDays: computeDaysTillExperience(date, timeZone),
		});
	};

	render() {
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<S... Remove this comment to see the full error message
		const { id, isPriceFetchInProgress, product, booking } = this.props;
		const bookPageInstructions = getBookPageInstructions(product);
		const hasBookPageInstructions = !!bookPageInstructions;
		const isGrandPrixProduct = checkIfGrandPrixProduct(id);

		if (
			isPriceFetchInProgress ||
			(!this.state.isCalendarOpen && !booking?.selectedDate)
		)
			return <PageLoader />;

		return (
			<SvgTourScreenWrapper className='desktop-booking-flow-entry-wrapper pad-top'>
				<BookingFlowHeader />
				<Conditional if={this.state.isCalendarOpen}>
					<Calendar
						isSvgCalendar
						id={this.props.id}
						closeOnOverlayClicked={Boolean(booking?.selectedDate)}
						trackDateSelected={this.trackDateSelected}
						onClose={() => this.toggleCalendar?.(false)}
						excludedClassesForClosingCalendar={[
							'date-selection-wrapper',
							'date-selection-button',
							'dropdown-div',
							'dropdown-svg',
						]}
					/>
				</Conditional>

				<Conditional if={booking?.selectedDate}>
					<div className='desktop-svg-select-screen-page-container'>
						<div className='desktop-svg-select-screen-page-wrapper'>
							<BannerWrapper>
								<RenderOneOf
									positionalConditions={[
										checkIfBahrainGrandPrixProduct(id),
										checkIfSaudiGrandPrixProduct(id),
									]}
									noDefault
								>
									<img
										alt='Bahrain GP Banner'
										src={getImgixUrl({
											url: GRAND_PRIX.BAHRAIN_GP
												.BANNER_IMAGE_URL.DESKTOP,
											width: 1600,
										})}
									/>
									<img
										alt='Saudi GP Banner'
										src={getImgixUrl({
											url: GRAND_PRIX.SAUDI_GP
												.BANNER_IMAGE_URL.DESKTOP,
											width: 1600,
										})}
									/>
								</RenderOneOf>
							</BannerWrapper>

							<Conditional if={hasBookPageInstructions}>
								<BookPageBanner
									id={id}
									markdown={bookPageInstructions}
								/>
							</Conditional>
							<DateTimeWrapper
								// @ts-expect-error TS(2769): No overload matches this call.
								hasBookPageInstructions={
									hasBookPageInstructions
								}
								className='date-time-wrapper'
							>
								<div className='date-time-content'>
									<div className='date-wrap'>
										<TitleSelectScreen
											text={strings.SCREEN_TITLE.DATE}
										/>
										<DateSelector
											isCalendarOpen={
												this.state.isCalendarOpen
											}
											toggleCalendar={this.toggleCalendar}
										/>
									</div>
									<div className='time-wrap'>
										<TitleSelectScreen
											text={
												isGrandPrixProduct
													? strings.SCREEN_TITLE
															.START_TIME
													: strings.SCREEN_TITLE
															.SHOWTIME
											}
										/>
										<TimeSelectorWrapper
											disableCursor={isGrandPrixProduct}
											id={id}
										/>
									</div>
								</div>
							</DateTimeWrapper>
							<div className='preference-wrapper'>
								<div className='tour-wrap'>
									<TitleSelectScreen
										text={strings.SCREEN_TITLE.PREFERENCE}
									/>
									{/* @ts-expect-error TS(2769): No overload matches this call. */}
									<SvgTourWrapper id={id} />
								</div>
							</div>
						</div>
						<ImageModal {...getExitIntentPopupProps(this)} />
					</div>
				</Conditional>
			</SvgTourScreenWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id, lang } = ownProps.router.query;

	return {
		id,
		lang,
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		booking: getBooking(state, id),
		isPriceFetchInProgress: getPriceFetchingStatus(state, id),
		host: getHost(state),
		domainConfig: getDomainConfig(state),
	};
};

const SvgTourPage = withRouter(connect(mapStateToProps, null)(SvgTourScreen));

export default SvgTourPage;
