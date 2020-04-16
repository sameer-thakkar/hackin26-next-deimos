import React from 'react';
import PropTypes from 'prop-types';
import StateUtils from 'Utils/stateUtils';

/**
 * HOC which takes in the component and goToNextStage function and
 * link it onClick of the component
 * @param Comp
 * @param goToNextStage
 */
const getContentBookButton = (Comp, goToNextStage) => {
	class ret extends React.Component {
		displayName = `makeContentBookButton(${Comp.displayName || Comp.name}`;

		static propTypes = {
			product: PropTypes.object.isRequired,
			pricing: PropTypes.object,
			booking: PropTypes.object.isRequired,
			location: PropTypes.object.isRequired,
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

const makeContentBookButton = goToNextStage => Comp =>
	getContentBookButton(Comp, goToNextStage);

/**
 * Minimal mapStateToProps to send in the required props
 * to makeContentBookButton HOC
 * @param state
 * @param ownProps
 */
const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.params.id),
	pricing: StateUtils.getPricing(state, ownProps.params.id),
	booking: StateUtils.getBooking(state, ownProps.params.id),
	location: ownProps.location,
});

export { mapStateToProps };
export default makeContentBookButton;
