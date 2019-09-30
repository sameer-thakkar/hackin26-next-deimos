import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import ProductMainOldCheckout from 'Components/mobile/productMainOldCheckout';
import { getBookingFlowUrl, getPaymentStage } from 'Utils/bookingFlowUtils';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import { getBreakup, getCurrency, getOriginalPrice } from 'Utils/breakupUtils';
import Gen from 'Utils/gen';
import Analytics from 'Utils/analytics';
import { CUSTOM_DIMENSIONS_KEYS } from 'Constants/constants';
import withRedirectChecker from 'Hocs/withRedirectChecker';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string.isRequired,
			pricing: PropTypes.object.isRequired,
			booking: PropTypes.object.isRequired,
			onPromoCodeInputChange: PropTypes.func.isRequired,
			onPeopleChange: PropTypes.func.isRequired,
			onStageChange: PropTypes.func.isRequired,
			onFetchPricing: PropTypes.func.isRequired,
			product: PropTypes.object.isRequired,
			location: PropTypes.object.isRequired,
		};

		componentDidMount() {
			const { id, onFetchPricing } = this.props;
			onFetchPricing(id);
		}

		componentDidUpdate(prevProps) {
			const { booking } = this.props;
			const { booking: prevBooking } = prevProps;
			const breakup = getBreakup(booking);
			if (breakup && breakup !== getBreakup(prevBooking)) {
				const currency = getCurrency(breakup);
				const cartValue = Gen.formatPrice(
					getOriginalPrice(breakup),
					currency,
				);
				Analytics.sendVariableToDataLayer({
					name: CUSTOM_DIMENSIONS_KEYS.CART_VALUE,
					value: cartValue,
				});
			}
		}

		onPeopleChange = people => {
			const { onPeopleChange, product, pricing } = this.props;
			const { id } = product;
			onPeopleChange({ id, pricing, people });
		};

		onStageChange = () => {
			const { product, pricing } = this.props;
			const { id } = product;
			const nextUrl = getBookingFlowUrl({
				productId: id,
				stage: getPaymentStage(pricing),
			});
			browserHistory.push(nextUrl);
		};

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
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

const oldestCheckoutScreen = propsGetterWrapper(ProductMainOldCheckout);
const DeferredPageComp = loaderUntilDeferred(oldestCheckoutScreen, PageLoader);
export default DeferredPageComp;
