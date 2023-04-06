import React from 'react';
import PropTypes from 'prop-types';

import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

/**
 * HOC which takes in the component and goToNextStage function and
 * link it onClick of the component
 * @param Comp
 * @param goToNextStage
 */
const getContentBookButton = (Comp: any, goToNextStage: any) => {
	class ret extends React.Component {
		displayName = `makeContentBookButton(${Comp.displayName || Comp.name}`;

		static propTypes = {
			product: PropTypes.object,
			pricing: PropTypes.object,
			booking: PropTypes.object,
			location: PropTypes.object,
			onDateSelected: PropTypes.func,
			onTimeSelected: PropTypes.func,
			onSlotSelected: PropTypes.func,
			openDateCalendar: PropTypes.func,
		};

		onClick = () => {
			goToNextStage(this.props);
		};

		render() {
			return (
				<Comp onClick={this.onClick} {...this.props} {...this.state} />
			);
		}
	}
	return ret;
};

const makeContentBookButton = (goToNextStage: any) => (Comp: any) =>
	getContentBookButton(Comp, goToNextStage);

/**
 * Minimal mapStateToProps to send in the required props
 * to makeContentBookButton HOC
 * @param state
 * @param ownProps
 */
const mapStateToProps = (state: any, ownProps: any) => ({
	product: getProduct(state, ownProps.router.query.id),
	pricing: getPricing(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
});

export { mapStateToProps };
export default makeContentBookButton;
