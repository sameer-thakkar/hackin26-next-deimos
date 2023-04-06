import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import ProductMainSelect from 'Components/desktop/productMainSelect';

import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';

function propsGetterWrapper(WrappedComponent: any) {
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

		onDateChange = (date: any) => {
			// @ts-expect-error TS(2339): Property 'onDateChange' does not exist on type 'Re... Remove this comment to see the full error message
			const { onDateChange, product } = this.props;
			const { id } = product;
			onDateChange({ id, date });
		};

		onTimeChange = (time: any) => {
			// @ts-expect-error TS(2339): Property 'onTimeChange' does not exist on type 'Re... Remove this comment to see the full error message
			const { onTimeChange, product } = this.props;
			const { id } = product;
			onTimeChange({ id, time });
		};

		onSlotChange = ({ time, tourId }: any) => {
			// @ts-expect-error TS(2339): Property 'onSlotChange' does not exist on type 'Re... Remove this comment to see the full error message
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
