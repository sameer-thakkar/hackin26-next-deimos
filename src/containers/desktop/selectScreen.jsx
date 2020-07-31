import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import exitIntentDetector from 'ouibounce';
import StateUtils from 'Utils/stateUtils';
import {
	getAnalyticsFlowType,
	isFlexiTourInfo,
	isSingleDateProduct,
	isSingleTimeProduct,
	isSingleVariantProduct,
} from 'Utils/bookingFlowUtils';
import ExitIntentExpUtils from 'Utils/exitIntentExperimentUtils';
import { setBookingTime, setBookingTourId } from 'Actions/booking';
import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import DateListWrapper from './dateListWrapper';
import ImageModal from 'Components/desktop/imageModal';
import VariantWrapper from './variantWrapper';
import TimeListWrapper from './timeList';
import CheckoutHeader from './headerBookingFlow';
import { strings } from 'Constants/strings';
import { INFORMATION_BANNER_TYPE, PAGE_TYPE } from 'Constants/constants';
import InformationalBanner from 'Components/common/informationalBanner';
import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
import { trackPageView } from 'Utils/analytics';
import PricingUtils from 'Utils/pricingUtils';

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
		const flowType = getAnalyticsFlowType(this.props.pricing);
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			'Flow Type': flowType,
		});
		exitIntentDetector(
			false,
			ExitIntentExpUtils.getOnMouseExitBehaviourConfig(this),
		);
	}

	componentDidUpdate() {
		const {
			pricing,
			booking: { selectedDate, selectedTime },
		} = this.props;
		if (pricing) {
			const { inventoryStructure } = pricing;
			if (!selectedTime && isSingleDateProduct(inventoryStructure)) {
				const defaultInventory = PricingUtils.getAvailableInventory(
					{ date: selectedDate },
					pricing,
				);
				if (defaultInventory) {
					this.setDefaultTime(defaultInventory);
				}
			}
		}
	}

	setDefaultTime = ({ startTime }) => {
		const { id, setTime } = this.props;
		setTime(id, startTime);
	};

	render() {
		const { id, pricing, product, isDiscountedFutureProduct } = this.props;
		if (pricing && product) {
			const { inventoryStructure, tourMap } = pricing;
			const isSingleTime = isSingleTimeProduct(inventoryStructure);
			const isSingleDate = isSingleDateProduct(inventoryStructure);
			const isSingleVariant = isSingleVariantProduct(inventoryStructure);
			const { isFlexiHomo } = isFlexiTourInfo(tourMap);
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
							/>
							<DateListWrapper id={id} />
							{isSingleTime && isSingleDate ? null : (
								<div
									className={
										isFlexiHomo && !isSingleVariant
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
									<TimeListWrapper id={id} />
								</div>
							)}
						</Conditional>
						{!isSingleVariant ? (
							<BookingFlowTitle
								title={
									(isSingleTime && isSingleDate) ||
									(isFlexiHomo && !isSingleVariant)
										? strings.formatString(
												strings.VP_TITLE_SELECT_VARIANT,
												2,
										  )
										: strings.formatString(
												strings.VP_TITLE_SELECT_VARIANT,
												3,
										  )
								}
							/>
						) : null}
						<VariantWrapper
							id={id}
							isDiscountedFutureProduct={
								isDiscountedFutureProduct
							}
						/>
					</div>
					<div style={{ height: '20em' }} />
					{/* Whitespace for footer */}
					<ImageModal
						{...ExitIntentExpUtils.getExitIntentPopupProps(this)}
					/>
				</div>
			);
		}
		return <PageLoader />;
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.router.query.id;
	const pricing = StateUtils.getPricing(state, id);
	const product = StateUtils.getProduct(state, id);
	return {
		id,
		pricing,
		product,
		booking: StateUtils.getBooking(state, ownProps.router.query.id),
		host: StateUtils.getHost(state),
		isDiscountedFutureProduct: StateUtils.isDiscountedFutureProductType(
			state,
		),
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
