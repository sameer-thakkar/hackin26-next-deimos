import React from 'react';
import cookie from 'nookies';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import exitIntentDetector from 'ouibounce';
import styled from 'styled-components';
import { fromJS } from 'immutable';

import InformationalBanner from 'Components/common/informationalBanner';
import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import ValidityStrip from 'Components/common/validityStrip';
import SelectionAndCheckoutFaqs from 'Components/common/selectionAndCheckoutFaqs';
import JumpToSectionLink from 'Components/common/jumpToSectionLink';
import DateListWrapper from './dateListWrapper';
import ImageModal from 'Components/desktop/imageModal';
import VariantWrapper from './variantWrapper';
import TimeListWrapper from './timeList';
import CheckoutHeader from './headerBookingFlow';

import {
	getBooking,
	getHost,
	getPricing,
	getProduct,
	getSandboxID,
	isDiscountedFutureProductType,
} from 'Utils/stateUtils';
import {
	getAnalyticsFlowType,
	getConfirmationType,
	getExperiencePolicyInfo,
	getOperationalHours,
	isFlexiTourInfo,
	isSingleDateProduct,
	isSingleTimeProduct,
	isSingleVariantProduct,
} from 'Utils/bookingFlowUtils';
import { getVariantList } from 'Utils/variantUtils';
import {
	getExitIntentPopupProps,
	getOnMouseExitBehaviourConfig,
} from 'Utils/exitIntentExperimentUtils';
import { formatTime } from 'Utils/dateUtils';
import { setBookingTime, setBookingTourId } from 'Actions/booking';
import { getAvailableInventory } from 'Utils/pricingUtils';

import {
	getCancellationIfFlexiCancellationProduct,
	getCancellationTextFromHTML,
	showFlexiCancellationIfExists,
} from 'Utils/productUtils';

import { strings } from 'Constants/strings';
import { COOKIE, INFORMATION_BANNER_TYPE } from 'Constants/constants';
import { selectPageEvents } from 'Utils/bookingUtils';

const PaddingDiv = styled.div`
	height: 10em;
`;

class SelectScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		setTime: PropTypes.func.isRequired,
		setBookingVariant: PropTypes.func.isRequired,
		host: PropTypes.string.isRequired,
		isDiscountedFutureProduct: PropTypes.bool,
	};

	state = {
		isExitIntentPopupOpen: false,
	};

	componentDidMount() {
		const { hsidCookie, product, pricing, router } = this.props;
		const { listingPrice } = product;

		if (!listingPrice) return;

		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing);

		// Flexi cancellation experiment
		const updatedHsid =
			hsidCookie.get(COOKIE.SANDBOX_ID) ||
			cookie.get()[COOKIE.SANDBOX_ID];

		this.showFlexiCancellation = showFlexiCancellationIfExists(
			product,
			fromJS({
				[COOKIE.SANDBOX_ID]: updatedHsid,
			}),
		);

		selectPageEvents(
			flowType,
			finalPrice,
			currencyCode,
			router.query?.currencyCode,
		);

		exitIntentDetector(false, getOnMouseExitBehaviourConfig(this));
	}

	componentDidUpdate(prevProps) {
		const {
			pricing,
			booking: { selectedDate, selectedTime },
			product,
			hsidCookie,
		} = this.props;
		if (pricing) {
			const { inventoryStructure } = pricing;
			if (!selectedTime && isSingleDateProduct(inventoryStructure)) {
				const defaultInventory = getAvailableInventory(
					{ date: selectedDate },
					pricing,
				);
				if (defaultInventory) {
					this.setDefaultTime(defaultInventory);
				}
			}
		}

		// Flexi cancellation experiment
		const updatedHsid =
			hsidCookie.get(COOKIE.SANDBOX_ID) ||
			cookie.get()[COOKIE.SANDBOX_ID];

		if (
			prevProps.hsidCookie.get(COOKIE.SANDBOX_ID) !== updatedHsid &&
			this.showFlexiCancellation === undefined
		) {
			this.showFlexiCancellation = showFlexiCancellationIfExists(
				product,
				fromJS({
					[COOKIE.SANDBOX_ID]: updatedHsid,
				}),
			);
		}
	}

	setDefaultTime = ({ startTime }) => {
		const { id, setTime } = this.props;
		setTime(id, startTime);
	};

	render() {
		const {
			booking,
			id,
			pricing,
			product,
			isDiscountedFutureProduct,
		} = this.props;

		if (pricing && product) {
			const { inventoryStructure, tourMap } = pricing;
			const { selectedDate, selectedTime } = booking;
			const { cancellation: cancellationFromProduct } = product;
			const confirmationType = getConfirmationType(id, product);
			const isSingleTime = isSingleTimeProduct(inventoryStructure);
			const isSingleDate = isSingleDateProduct(inventoryStructure);
			const isSingleVariant = isSingleVariantProduct(inventoryStructure);
			const { isFlexiHomo } = isFlexiTourInfo(tourMap);
			const { validity: validityFromProduct } = product;
			const operationalHours = getOperationalHours(pricing, booking);
			const {
				isStrictBookingPolicy,
				amendableUntil,
			} = getExperiencePolicyInfo(pricing, booking, product);
			let isMultiVariantSingleAvailability = false;
			if (selectedDate && selectedTime) {
				const variantList = getVariantList(
					pricing,
					selectedDate,
					selectedTime,
				);
				isMultiVariantSingleAvailability =
					!isSingleVariant &&
					variantList &&
					variantList.length === 1 &&
					variantList[0].isAvailable;
			}

			const validity = this.showFlexiCancellation
				? getCancellationTextFromHTML(cancellationFromProduct)
				: validityFromProduct;

			const cancellation =
				getCancellationIfFlexiCancellationProduct(
					this.showFlexiCancellation,
					true,
				) ?? cancellationFromProduct;

			return (
				<div className='desktop-select-screen-page-container'>
					<CheckoutHeader />
					<div className='desktop-select-screen-page-wrapper'>
						<Conditional if={isDiscountedFutureProduct}>
							<InformationalBanner
								type={
									INFORMATION_BANNER_TYPE.DISCOUNTED_FUTURES
								}
							/>
						</Conditional>
						<Conditional if={!isDiscountedFutureProduct}>
							<BookingFlowTitle
								title={
									isSingleTime && isSingleDate
										? strings.VP_TITLE_DATE
										: strings.VP_TITLE_SELECT_DATE
								}
							>
								<JumpToSectionLink
									title={strings.VP_HAVE_QUESTIONS}
									to='booking-flow-faqs'
								/>
							</BookingFlowTitle>
							<Conditional if={validity}>
								<ValidityStrip
									validity={validity}
									isSelectScreen
								/>
							</Conditional>
							<DateListWrapper id={id} />
							{isSingleTime && isSingleDate ? null : (
								<div
									className={
										isFlexiHomo &&
										!isSingleVariant &&
										!isMultiVariantSingleAvailability
											? 'hidden-element'
											: ''
									}
								>
									<BookingFlowTitle
										title={
											isSingleTime
												? strings.VP_TITLE_TIME
												: strings.VP_TITLE_SELECT_TIME
										}
									/>
									<TimeListWrapper
										id={id}
										isMultiVariantSingleAvailability={
											isMultiVariantSingleAvailability
										}
									/>
								</div>
							)}
						</Conditional>
						<Conditional
							if={
								!isSingleVariant &&
								!isMultiVariantSingleAvailability
							}
						>
							<BookingFlowTitle
								title={strings.VP_TITLE_SELECT_VARIANT}
							/>
						</Conditional>
						<VariantWrapper
							id={id}
							isDiscountedFutureProduct={
								isDiscountedFutureProduct
							}
						/>
					</div>
					<SelectionAndCheckoutFaqs
						id={id}
						selectionPageData={{
							cancellationPolicy: cancellation,
							operationalHours: operationalHours
								? strings.formatString(
										strings.FROM_TO_TIME,
										formatTime(operationalHours.startTime),
										formatTime(operationalHours.endTime),
								  )
								: null,
							confirmationType,
							isStrictBookingPolicy,
							amendableUntil,
						}}
					/>
					{/* Whitespace for footer */}
					<PaddingDiv />
					<ImageModal {...getExitIntentPopupProps(this)} />
				</div>
			);
		}
		return <PageLoader />;
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.router.query.id;
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	return {
		id,
		pricing,
		product,
		booking: getBooking(state, ownProps.router.query.id),
		host: getHost(state),
		isDiscountedFutureProduct: isDiscountedFutureProductType(state),
		hsidCookie: fromJS({ [COOKIE.SANDBOX_ID]: getSandboxID(state) }),
	};
};

const mapDispatchToProps = dispatch => ({
	setTime(id, time) {
		dispatch(setBookingTime({ id, time }));
	},
	setBookingVariant(id, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
	},
});

const SelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectScreen),
);

export default SelectPage;
