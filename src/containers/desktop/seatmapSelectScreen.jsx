import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import ProductMainSelect from 'Components/desktop/productMainSelect';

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
		};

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

		onTourChange = ({ id, tourId }) =>
			this.props.onTourChange({ id, tourId });

		onVariantChange = ({ id, variantId }) =>
			this.props.onVariantChange({ id, variantId });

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
				onTourChange={this.onTourChange}
				onVariantChange={this.onVariantChange}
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
