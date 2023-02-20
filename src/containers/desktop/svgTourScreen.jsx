import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import exitIntentDetector from 'ouibounce';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

import {
	getBooking,
	getDomainConfig,
	getHost,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import {
	getExitIntentPopupProps,
	getOnMouseExitBehaviourConfig,
} from 'Utils/exitIntentExperimentUtils';
import { getBookPageInstructions, getIsGpMotors } from 'Utils/productUtils';
import ImageModal from 'Components/desktop/imageModal';
import TitleSelectScreen from 'Components/desktop/titleSelectScreen';
import TimeSelectorWrapper from './timeSelectorWrapper';
import DateSelector from './dateSelector';
import SvgTourWrapper from './svgTourWrapper';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import BookPageBanner from 'Components/common/bookPageBanner';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { trackPageLoaded } from 'Utils/analytics';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import PageLoader from 'Components/common/pageLoader';

const SvgTourScrennWrapper = styled.div`
	.instructions-banner {
		.markdown-container {
			margin-left: 3rem;
		}
	}
`;

const DateTimeWrapper = styled.div`
	margin: ${({ hasBookPageInstructions }) =>
		hasBookPageInstructions ? '3rem 0 3.6rem' : '5rem 0 3.6rem'};

	.date-time-content {
		display: flex;
		align-content: flex-start;
		max-width: 120em;
		margin: 0 auto;
		padding: 1em 1em 0 3em;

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

class SvgTourScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		host: PropTypes.string,
		domainConfig: PropTypes.object,
		router: PropTypes.object,
	};

	state = {
		isExitIntentPopupOpen: false,
		pageLoadTracked: false,
	};

	componentDidMount = () => {
		const { id, router, product, pricing, domainConfig } = this.props;
		const { listingPrice } = product;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing, product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const { tours } = pricing;
		const toursCount = tours?.length;

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName,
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
		const { id, isPriceFetchInProgress, product, isGpMotors } = this.props;
		const bookPageInstructions = getBookPageInstructions(product);
		const hasBookPageInstructions = !!bookPageInstructions;

		if (isPriceFetchInProgress) return <PageLoader />;

		return (
			<SvgTourScrennWrapper
				className={`desktop-booking-flow-entry-wrapper pad-top`}
			>
				<BookingFlowHeader />
				<div className='desktop-svg-select-screen-page-container'>
					<div className='desktop-svg-select-screen-page-wrapper'>
						{hasBookPageInstructions && (
							<BookPageBanner markdown={bookPageInstructions} />
						)}
						<DateTimeWrapper
							hasBookPageInstructions={hasBookPageInstructions}
							className='date-time-wrapper'
						>
							<div className='date-time-content'>
								<div className='wrap-with-title date-wrap'>
									<TitleSelectScreen
										text={strings.SCREEN_TITLE.DATE}
									/>
									<DateSelector />
								</div>
								<div className='wrap-with-title time-wrap'>
									<TitleSelectScreen
										text={
											isGpMotors
												? strings.SCREEN_TITLE
														.START_TIME
												: strings.SCREEN_TITLE.SHOWTIME
										}
									/>
									<TimeSelectorWrapper
										disableCursor={isGpMotors}
										id={id}
									/>
								</div>
							</div>
						</DateTimeWrapper>
						<div className='preference-wrapper'>
							<div className='wrap-with-title tour-wrap'>
								<TitleSelectScreen
									text={strings.SCREEN_TITLE.PREFERENCE}
								/>
								<SvgTourWrapper />
							</div>
						</div>
					</div>

					<ImageModal {...getExitIntentPopupProps(this)} />
				</div>
			</SvgTourScrennWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;

	return {
		id,
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		booking: getBooking(state, id),
		isPriceFetchInProgress: getPriceFetchingStatus(state, id),
		host: getHost(state),
		domainConfig: getDomainConfig(state),
		isGpMotors: getIsGpMotors(id),
	};
};

const SvgTourPage = withRouter(connect(mapStateToProps, null)(SvgTourScreen));

export default SvgTourPage;
