import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import ProductMainPayment from 'Components/mobile/productMainPayment';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import { BOOKING_FLOW_STAGE, POST_CHECKOUT_STAGES } from 'Constants/constants';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string.isRequired,
			pricing: PropTypes.object.isRequired,
			booking: PropTypes.object.isRequired,
			product: PropTypes.object.isRequired,
			location: PropTypes.object.isRequired,
			onDateChange: PropTypes.func.isRequired,
			onStageChange: PropTypes.func.isRequired,
		};

		componentDidUpdate() {
			const { product, booking } = this.props;
			const { id } = product;
			const { stage, bookingResponse } = booking;
			if (this.hasStageChanged(stage)) {
				const { secureId } = bookingResponse;
				const nextUrl = getBookingFlowUrl({
					productId: id,
					stage,
					key: secureId,
				});
				browserHistory.push(nextUrl);
			}
		}

		onDateChange = date => {
			const { onDateChange, product } = this.props;
			const { id } = product;
			onDateChange({ id, date });
		};

		onStageChange = () => {
			const { onStageChange, product } = this.props;
			const { id } = product;
			onStageChange({ id, stage: BOOKING_FLOW_STAGE.CONFIRMATION });
		};

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				onDateChange={this.onDateChange}
				onStageChange={this.onStageChange}
			/>
		);

		hasStageChanged = stage => POST_CHECKOUT_STAGES.includes(stage);

		render() {
			const { booking } = this.props;
			const { stage } = booking;
			if (this.hasStageChanged(stage)) return <PageLoader />;
			return this.getWrappedComponent();
		}
	}
	return withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(PropsGetterComponent),
	);
}

const oldPaymentScreen = propsGetterWrapper(ProductMainPayment);
const DeferredPageComp = loaderUntilDeferred(oldPaymentScreen, PageLoader);
export default DeferredPageComp;
