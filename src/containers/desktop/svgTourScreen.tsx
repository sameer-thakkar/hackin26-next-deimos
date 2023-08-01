import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'ouib... Remove this comment to see the full error message
import exitIntentDetector from 'ouibounce';
import styled, { css } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import LfcCardSection from 'Components/common/lfcCardSection';
import LfcCarouselGallery from 'Components/common/lfcCarouselGallery';
import PageLoader from 'Components/common/pageLoader';
import RenderOneOf from 'Components/common/renderOneOf';
import ImageModal from 'Components/desktop/imageModal';
import TitleSelectScreen from 'Components/desktop/titleSelectScreen';

import { trackPageLoaded } from 'Utils/analytics';
import {
	checkIfArabianGrandPrixProduct,
	checkIfBahrainGrandPrixProduct,
	checkIfGrandPrixProduct,
	checkIfSaudiGrandPrixProduct,
	getAnalyticsFlowType,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import {
	getExitIntentPopupProps,
	getOnMouseExitBehaviourConfig,
} from 'Utils/exitIntentExperimentUtils';
import { isWhitelabel as isWhitelabelHost } from 'Utils/hostUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getBookPageInstructions } from 'Utils/productUtils';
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
		max-width: 120rem;
		margin: 0 auto;
		padding-top: 2rem;

		.select-screen-title {
			span {
				${({
					// @ts-expect-error TS(2339): Property '$isArabianGrandPrixProduct' does not exi... Remove this comment to see the full error message
					$isArabianGrandPrixProduct,
				}) =>
					$isArabianGrandPrixProduct &&
					css`
						${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
					`};
			}
		}
	}
`;

const DateTimeWrapper = styled.div`
	margin: ${({
		// @ts-expect-error TS(2339): Property 'hasBookPageInstructions' does not exist ... Remove this comment to see the full error message
		hasBookPageInstructions,
	}) => (hasBookPageInstructions ? '3rem 0 3.6rem' : '5rem 0 3.6rem')};
	display: ${({
		// @ts-expect-error TS(2339): Property '$isArabianGrandPrixProduct' does not exi... Remove this comment to see the full error message
		$isArabianGrandPrixProduct,
	}) => ($isArabianGrandPrixProduct ? 'none' : 'block')};

	.date-time-content {
		display: flex;
		align-content: flex-start;
		max-width: 120em;
		margin: 0 auto;
		padding: 1em 1em 0 0;

		.date-wrap,
		.time-wrap {
			margin-right: 2.4rem;
			position: relative;
		}
	}

	.date-selection-wrapper {
		margin-top: 0;
	}

	.date-selection-button {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}

	.dropdown-div {
		background: ${colors.WHITE} !important;

		svg {
			width: 1.6rem !important;
			height: 1.6rem !important;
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
	margin: 2rem auto 0;
	max-width: 120rem;

	img {
		width: 100%;
		max-width: 120rem;
		height: 100%;
	}
`;

const SectionWrapper = styled.div`
	margin: 8rem auto 0;
	max-width: 120rem;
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
	};

	componentDidMount = () => {
		const { id, router, product, pricing, domainConfig } = this.props;
		const { listingPrice, livePricingSupported } = product;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing, product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const { tours } = pricing;
		const toursCount = tours?.length;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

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
						getAnalyticsFlowType(pricing),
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

	render() {
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<S... Remove this comment to see the full error message
		const { id, lang, isPriceFetchInProgress, product, host } = this.props;
		const bookPageInstructions = getBookPageInstructions(product);
		const hasBookPageInstructions = !!bookPageInstructions;
		const isGrandPrixProduct = checkIfGrandPrixProduct(id);
		const isArabianGrandPrixProduct = checkIfArabianGrandPrixProduct(id);
		const isWhitelabel = isWhitelabelHost({ host });

		if (isPriceFetchInProgress) return <PageLoader />;

		return (
			<SvgTourScreenWrapper
				className='desktop-booking-flow-entry-wrapper pad-top'
				// @ts-expect-error TS(2769): No overload matches this call.
				$isArabianGrandPrixProduct={isArabianGrandPrixProduct}
			>
				<BookingFlowHeader />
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
							hasBookPageInstructions={hasBookPageInstructions}
							className='date-time-wrapper'
							$isArabianGrandPrixProduct={
								isArabianGrandPrixProduct
							}
						>
							<div className='date-time-content'>
								<div className='date-wrap'>
									<TitleSelectScreen
										text={strings.SCREEN_TITLE.DATE}
									/>
									<DateSelector />
								</div>
								<div className='time-wrap'>
									<TitleSelectScreen
										text={
											isGrandPrixProduct
												? strings.SCREEN_TITLE
														.START_TIME
												: strings.SCREEN_TITLE.SHOWTIME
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
									text={
										isArabianGrandPrixProduct
											? 'Select Grandstand'
											: strings.SCREEN_TITLE.PREFERENCE
									}
								/>
								{/* @ts-expect-error TS(2769): No overload matches this call. */}
								<SvgTourWrapper id={id} />
							</div>
						</div>
					</div>

					<Conditional if={isArabianGrandPrixProduct}>
						<SectionWrapper>
							{/* @ts-expect-error TS(2322): Type '{ id: string; lang: any; }' is not assignabl... Remove this comment to see the full error message */}
							<LfcCarouselGallery id={String(id)} lang={lang} />
						</SectionWrapper>
						<SectionWrapper>
							<LfcCardSection id={String(id)} lang={lang} />
						</SectionWrapper>

						<Conditional if={isWhitelabel}>
							<div style={{ height: '8rem' }} />
						</Conditional>
					</Conditional>
					<ImageModal {...getExitIntentPopupProps(this)} />
				</div>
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
