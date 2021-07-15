import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import ProductMainSelect from 'Components/mobile/productMainSelect';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string,
			pricing: PropTypes.object,
			booking: PropTypes.object,
			product: PropTypes.object,
			location: PropTypes.object,
			params: PropTypes.object,
			onFetchPricing: PropTypes.func,
			onDateChange: PropTypes.func,
			onTimeChange: PropTypes.func,
			onSlotChange: PropTypes.func,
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

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				onDateChange={this.onDateChange}
				onTimeChange={this.onTimeChange}
				onSlotChange={this.onSlotChange}
			/>
		);

		render() {
			return this.getWrappedComponent();
		}
	}
	return withRouter(
		connect(mapStateToProps, mapDispatchToProps)(PropsGetterComponent),
	);
}

const OldSelectScreen = propsGetterWrapper(ProductMainSelect);

export default OldSelectScreen;
