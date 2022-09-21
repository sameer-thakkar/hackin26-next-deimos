import React from 'react';
import { POST_CHECKOUT_STAGES } from 'Constants/constants';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import {
	bookingFlowPush,
	getConfirmationStage,
	getFlowType,
} from 'Utils/bookingFlowUtils';
import PropTypes from 'prop-types';
import PageLoader from 'Components/common/pageLoader';
import CheckoutScreen from './checkoutScreen';
import { getBreakupObject } from 'Utils/breakupUtils';
import { getIsApplied } from 'Utils/promoUtils';
import { getCheckoutMetadataRequestObject } from 'Utils/checkoutScreenUtils';

class CheckoutWrapper extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		currentCity: PropTypes.object,
		product: PropTypes.object,
		pricing: PropTypes.object,
		id: PropTypes.string,
		location: PropTypes.object,
		booking: PropTypes.object,
		paymentCard: PropTypes.object,
		seatSVG: PropTypes.string,
		seatMap: PropTypes.object,
		user: PropTypes.object,
		fetchUserDetails: PropTypes.func,
		onDateChange: PropTypes.func,
		onTimeChange: PropTypes.func,
		onSlotChange: PropTypes.func,
		onPeopleChange: PropTypes.func,
		onStageChange: PropTypes.func,
		onUserDetailsChange: PropTypes.func,
		onPromoCodeInputChange: PropTypes.func,
		onPromoCodeApply: PropTypes.func,
		onSetPromoCode: PropTypes.func,
		onUserNameComplete: PropTypes.func,
		onCardHolderNameChange: PropTypes.func,
		onCardNumberChange: PropTypes.func,
		onMonthChange: PropTypes.func,
		onYearChange: PropTypes.func,
		onCVVChange: PropTypes.func,
		makeSeatmapBooking: PropTypes.func,
		getOrderStatusConfirmation: PropTypes.func,
		isFetchingOrderStatusConfirmation: PropTypes.bool,
		orderStatusConfirmation: PropTypes.object,
		paymentGateway: PropTypes.string,
		onAddressChange: PropTypes.func.isRequired,
	};
	state = { autoApplied: false };

	componentDidMount() {
		const { pricing, booking, onFetchCheckoutMetadata } = this.props;
		this.triggerStageChange();
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
	}

	componentDidUpdate() {
		this.triggerStageChange();
		const { booking, onSetPromoCode, onPromoCodeApply, router } =
			this.props;
		const { id } = booking;
		const breakup = getBreakupObject(booking);
		const { couponCode } = router.query;
		const isApplied = getIsApplied(booking);

		if (couponCode && !this.state.autoApplied && breakup && !isApplied) {
			this.setState({ autoApplied: true }, () => {
				onSetPromoCode(couponCode);
				onPromoCodeApply({ id, booking });
			});
		}
	}

	onStageChange = () => {
		const { onStageChange, product, pricing } = this.props;
		const { id } = product;
		onStageChange({ id, stage: getConfirmationStage(pricing) });
	};

	onDateChange = date => {
		const { onDateChange, product } = this.props;
		const { id } = product;
		onDateChange({ id, date });
	};

	onPeopleChange = people => {
		const { onPeopleChange, product, pricing } = this.props;
		const { id } = product;
		onPeopleChange({ id, pricing, people });
	};

	hasStageChanged = booking => {
		const { stage } = booking;
		return POST_CHECKOUT_STAGES.includes(stage);
	};

	triggerStageChange = () => {
		const {
			product,
			booking,
			router: {
				query: { lang, couponCode },
			},
		} = this.props;
		const { id } = product;
		const { stage, bookingResponse, instantCheckout } = booking;
		if (this.hasStageChanged(booking)) {
			const { secureId } = bookingResponse;
			bookingFlowPush({
				id,
				stage,
				lang,
				key: secureId,
				trackConversion: true,
				instantCheckout,
				couponCode,
			});
		}
	};

	render() {
		const { booking, pricing, product } = this.props;

		if (!booking || this.hasStageChanged(booking)) {
			return <PageLoader />;
		}
		const flowType = getFlowType(pricing, product);
		return (
			<>
				<CheckoutScreen
					{...this.props}
					onDateChange={this.onDateChange}
					onPeopleChange={this.onPeopleChange}
					onStageChange={this.onStageChange}
					flowType={flowType}
				/>
			</>
		);
	}
}

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(CheckoutWrapper),
);
