/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
/* Utilities */
import StateUtils from 'Utils/stateUtils';
import { getBookingFlowUrl, getVariantList } from 'Utils/bookingFlowUtils';
/* Actions */
import { setBookingDate, setBookingTourId } from 'Actions/booking';
/* Components */
import VariantItem from './variantItem';
/* Constants */
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';

class VariantSelectionList extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object,
		selectedDate: PropTypes.string,
		onVariantClick: PropTypes.func.isRequired,
		getNextAvailableDate: PropTypes.func,
		onClickNextAvailableDate: PropTypes.func,
		params: PropTypes.object.isRequired,
	};

	onVariantItemClick = variantId => {
		const {
			onVariantClick,
			id,
			params: { lang },
			selectedDate,
		} = this.props;
		onVariantClick(id, variantId);
		browserHistory.push(
			getBookingFlowUrl({
				productId: id,
				lang,
				stage: BOOKING_FLOW_STAGE.SELECT,
				subStage: BOOKING_FLOW_SUBSTAGE.TIME,
				date: selectedDate,
				variantId,
			}),
		);
	};

	getVariantsHTML = () => {
		const {
			id,
			selectedDate,
			pricing,
			getNextAvailableDate,
			onClickNextAvailableDate,
		} = this.props;
		if (!pricing || !selectedDate) {
			return (
				<span>The product doesn't have any available inventory.</span>
			);
		}
		const { inventoryStructure, tourMap, inventoryMap } = pricing;
		const variantList = getVariantList(pricing, selectedDate);
		return variantList.map(
			({
				id: variantId,
				isAvailable,
				nextAvailable,
				nextAvailableJsDate,
			}) => {
				const tour = tourMap.getIn([variantId, 0]);
				const inventory = isAvailable
					? inventoryMap.getIn([selectedDate, variantId, 0])
					: {};
				return (
					<VariantItem
						id={id}
						key={variantId}
						tour={tour}
						inventory={inventory}
						isAvailable={isAvailable}
						nextAvailable={nextAvailable}
						nextAvailableJsDate={nextAvailableJsDate}
						variantId={variantId}
						onVariantItemClick={this.onVariantItemClick}
						onClickNextAvailableDate={onClickNextAvailableDate}
						inventoryStructure={inventoryStructure}
						selectedDate={selectedDate}
						getNextAvailableDate={getNextAvailableDate}
					/>
				);
			},
		);
	};

	render = () => (
		<div className='variant-selection-page-wrapper'>
			{this.getVariantsHTML()}
		</div>
	);
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps;
	const { selectedDate } = StateUtils.getBooking(state, id);
	const pricing = StateUtils.getPricing(state, id);
	return {
		selectedDate,
		pricing,
	};
};

const mapDispatchToProps = dispatch => ({
	onVariantClick(id, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
	},
	getNextAvailableDate({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});

const VariantSelectionListPage = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(VariantSelectionList),
);
export default VariantSelectionListPage;
