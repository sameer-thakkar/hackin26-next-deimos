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
			const { onDateChange, product } = this.props;
			const { id } = product;
			onDateChange({ id, date });
		};

		onTimeChange = time => {
			const { onTimeChange, product } = this.props;
			const { id } = product;
			onTimeChange({ id, time });
		};

		onSlotChange = ({ time, tourId }) => {
			const { onSlotChange, product, pricing } = this.props;
			const { id } = product;
			onSlotChange({ id, pricing, time, tourId });
		};
		/* End: This is of no use */
		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				isSvg={true}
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
