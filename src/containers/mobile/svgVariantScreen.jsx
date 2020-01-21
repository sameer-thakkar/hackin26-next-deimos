import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import ProductMainVariant from 'Components/mobile/productMainVariant';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string.isRequired,
			pricing: PropTypes.object.isRequired,
			booking: PropTypes.object.isRequired,
			product: PropTypes.object.isRequired,
			location: PropTypes.object.isRequired,
			onDateChange: PropTypes.func.isRequired,
			onTimeChange: PropTypes.func.isRequired,
			onSlotChange: PropTypes.func.isRequired,
			onSeatMapChange: PropTypes.func.isRequired,
			onFetchPricing: PropTypes.func.isRequired,
			params: PropTypes.object.isRequired,
			currentCity: PropTypes.object,
			seatSVG: PropTypes.string,
		};

		componentDidMount() {
			const { id, onFetchPricing } = this.props;
			onFetchPricing(id);
		}

		onDateChange = date => {
			const {
				product: { id },
				onDateChange,
			} = this.props;
			onDateChange({ id, date });
		};

		onTimeChange = time => {
			const {
				product: { id },
				onTimeChange,
			} = this.props;
			onTimeChange({ id, time });
		};

		onSlotChange = ({ time, tourId }) => {
			const {
				product: { id },
				onSlotChange,
				pricing,
			} = this.props;
			onSlotChange({ id, pricing, time, tourId });
		};

		onSeatMapChange = ({ seatMapInfo }) => {
			const {
				product: { id },
				onSeatMapChange,
			} = this.props;
			onSeatMapChange({ id, seatMapInfo });
		};

		onVariantStageChange = (variantId, auto = false) => {
			const {
				product: { id },
				params: { lang },
				booking: { selectedDate, selectedTime },
			} = this.props;
			const nextUrl = getBookingFlowUrl({
				productId: id,
				lang,
				stage: BOOKING_FLOW_STAGE.SVG_VARIANT,
				subStage: BOOKING_FLOW_SUBSTAGE.PAX,
				date: selectedDate,
				time: selectedTime,
				variantId,
			});
			if (auto) {
				browserHistory.replace(nextUrl);
			} else {
				browserHistory.push(nextUrl);
			}
		};

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				onTimeChange={this.onTimeChange}
				onDateChange={this.onDateChange}
				onSlotChange={this.onSlotChange}
				onStageChange={this.onVariantStageChange}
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
		)(PropsGetterComponent),
	);
}

const svgVariantScreen = propsGetterWrapper(ProductMainVariant);
const DeferredPageComp = loaderUntilDeferred(svgVariantScreen, PageLoader);
export default DeferredPageComp;
