import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import ProductMainSelect from 'Components/desktop/productMainSelect';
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
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(PropsGetterComponent),
	);
}

const oldSelectScreen = propsGetterWrapper(ProductMainSelect);
const DeferredPageComp = loaderUntilDeferred(oldSelectScreen, PageLoader);
export default DeferredPageComp;
