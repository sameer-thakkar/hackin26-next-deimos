/**
 * Author: Himanshu.
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import SeatmapOldCheckout from 'Components/mobile/seatmapOldCheckout';
import { getPaymentStage } from 'Utils/bookingFlowUtils';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import withRedirectChecker from 'Hocs/withRedirectChecker';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string.isRequired,
			pricing: PropTypes.object.isRequired,
			booking: PropTypes.object.isRequired,
			onPromoCodeInputChange: PropTypes.func.isRequired,
			onPeopleChange: PropTypes.func.isRequired,
			onDateChange: PropTypes.func.isRequired,
			onStageChange: PropTypes.func.isRequired,
			product: PropTypes.object.isRequired,
			location: PropTypes.object.isRequired,
			user: PropTypes.object,
			onUserNameComplete: PropTypes.func.isRequired,
			onPromoCodeApply: PropTypes.func.isRequired,
			onUserDetailsChange: PropTypes.func.isRequired,
			currentCity: PropTypes.string,
			makeSeatmapBooking: PropTypes.func.isRequired,
			paymentGateway: PropTypes.string,
			seatMap: PropTypes.object,
			paymentCard: PropTypes.object.isRequired,
		};

		onDateChange = date => {
			const {
				product: { id },
				onDateChange,
			} = this.props;
			onDateChange({ id, date });
		};

		onPeopleChange = people => {
			const { onPeopleChange, product, pricing } = this.props;
			const { id } = product;
			onPeopleChange({ id, pricing, people });
		};

		onStageChange = () => {
			const { onStageChange, product, pricing } = this.props;
			const { id } = product;
			onStageChange({ id, stage: getPaymentStage(pricing) });
		};

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				onDateChange={this.onDateChange}
				onPeopleChange={this.onPeopleChange}
				onStageChange={this.onStageChange}
			/>
		);
		render() {
			return this.getWrappedComponent();
		}
	}
	return withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(withRedirectChecker(PropsGetterComponent)),
	);
}

const seatmapCheckoutScreen = propsGetterWrapper(SeatmapOldCheckout);
const DeferredPageComp = loaderUntilDeferred(seatmapCheckoutScreen, PageLoader);
export default DeferredPageComp;
