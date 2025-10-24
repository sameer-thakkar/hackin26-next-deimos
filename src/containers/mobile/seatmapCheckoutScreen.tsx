import React, { useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import { BrandLoader } from 'Components/common/brandLoader';
import { useInvokeBookingRequest } from 'Components/mobile/retryPayment/hooks/useInvokeBookingRequest';
import SeatmapCheckout from 'Components/mobile/seatmapCheckout';

import { useSavedCardStateHandler } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';

import type { TPaymentMethod } from 'Constants/constants';
import { POST_CHECKOUT_STAGES } from 'Constants/constants';

function propsGetterWrapper(WrappedComponent: any) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string,
			pricing: PropTypes.object,
			booking: PropTypes.object,
			onPromoCodeInputChange: PropTypes.func,
			onPeopleChange: PropTypes.func,
			onDateChange: PropTypes.func,
			onStageChange: PropTypes.func,
			product: PropTypes.object,
			location: PropTypes.object,
			user: PropTypes.object,
			onUserNameComplete: PropTypes.func,
			onPromoCodeApply: PropTypes.func,
			onUserDetailsChange: PropTypes.func,
			currentCity: PropTypes.string,
			seatMap: PropTypes.object,
			paymentCard: PropTypes.object,
		};

		onDateChange = (date: any) => {
			const {
				// @ts-expect-error TS(2339): Property 'onDateChange' does not exist on type 'Re... Remove this comment to see the full error message
				onDateChange,
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
			} = this.props;
			onDateChange({ id, date });
		};

		onPeopleChange = (people: any) => {
			// @ts-expect-error TS(2339): Property 'onPeopleChange' does not exist on type '... Remove this comment to see the full error message
			const { onPeopleChange, product, pricing } = this.props;
			const { id } = product;
			onPeopleChange({ id, pricing, people });
		};

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				onDateChange={this.onDateChange}
				onPeopleChange={this.onPeopleChange}
			/>
		);

		hasStageChanged = (stage: any) => POST_CHECKOUT_STAGES.includes(stage);

		render() {
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			const { booking } = this.props;
			const { stage } = booking;
			if (this.hasStageChanged(stage)) {
				return <BrandLoader isLoading />;
			}
			return this.getWrappedComponent();
		}
	}
	return withRouter(
		connect(mapStateToProps, mapDispatchToProps)(PropsGetterComponent),
	);
}

const SeatmapCheckoutScreen = propsGetterWrapper(SeatmapCheckout);

const FunctionalSeatmapCheckoutScreen = (props: any) => {
	const [paymentMethod, setPaymentMethod] = useState<
		TPaymentMethod | undefined
	>(undefined);
	const [forceValidate, setForceValidate] = useState(false);
	const { savedCardDetails, setSavedCardDetails } =
		useSavedCardStateHandler();
	const [userSubscribed, setUserSubscribed] = useState(true);

	const {
		validateBookingRequest,
		initiateBookingRequest,
		onStageChange,
		getBookingRequest,
	} = useInvokeBookingRequest({
		paymentMethod,
		setForceValidate,
		savedCardDetails,
		whatsappOptIn: userSubscribed,
	});

	return (
		<SeatmapCheckoutScreen
			{...props}
			validateBookingRequest={validateBookingRequest}
			initiateBooking={initiateBookingRequest}
			onPaymentStageChange={onStageChange}
			getBookingRequest={getBookingRequest}
			forceValidate={forceValidate}
			setForceValidate={setForceValidate}
			paymentMethod={paymentMethod}
			setPaymentMethod={setPaymentMethod}
			savedCardDetails={savedCardDetails}
			setSavedCardDetails={setSavedCardDetails}
			userSubscribed={userSubscribed}
			setUserSubscribed={setUserSubscribed}
		/>
	);
};

export default FunctionalSeatmapCheckoutScreen;
