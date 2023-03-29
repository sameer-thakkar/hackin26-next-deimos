import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import ProductMainSelect from 'Components/desktop/productMainSelect';

import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string,
			pricing: PropTypes.object,
			booking: PropTypes.object,
			product: PropTypes.object,
			location: PropTypes.object,
			onDateChange: PropTypes.func,
			onTimeChange: PropTypes.func,
			onSlotChange: PropTypes.func,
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

		onTourChange = ({ id, tourId, defaultSelection }) =>
			this.props.onTourChange({ id, tourId, defaultSelection });

		onVariantChange = ({ id, variantId, defaultSelection }) =>
			this.props.onVariantChange({ id, variantId, defaultSelection });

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
