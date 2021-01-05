import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import ProductMainCheckout from 'Components/mobile/productMainCheckout';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import PageLoader from 'Components/common/pageLoader';
import {
	BOOKING_FLOW_STAGE,
	FLAGS_IMAGE,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';
import { getImgixCompressedImageUrl } from 'Utils/imageUtils';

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
			// Note: This is to prefetch the flags png we use in checkout page
			const flagImg = new Image();
			flagImg.src = getImgixCompressedImageUrl(FLAGS_IMAGE);
		}

		componentDidUpdate() {
			const { booking, instantCheckout } = this.props;
			const { stage, bookingResponse } = booking;
			if (this.hasStageChanged(stage)) {
				const { secureId } = bookingResponse;
				bookingFlowPush({
					stage,
					key: secureId,
					trackConversion: true,
					instantCheckout,
				});
			}
		}

		onPeopleChange = people => {
			const { onPeopleChange, product, pricing } = this.props;
			const { id } = product;
			onPeopleChange({ id, pricing, people });
		};

		onStageChange = () => {
			const { onStageChange, product } = this.props;
			const { id } = product;
			onStageChange({ id, stage: BOOKING_FLOW_STAGE.CONFIRMATION });
		};

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				onPeopleChange={this.onPeopleChange}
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
		connect(mapStateToProps, mapDispatchToProps)(PropsGetterComponent),
	);
}

const OldCheckoutScreen = propsGetterWrapper(ProductMainCheckout);

export default OldCheckoutScreen;
