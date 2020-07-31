/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
/* Utilities */
import StateUtils from 'Utils/stateUtils';
import { bookingFlowPush, getVariantList } from 'Utils/bookingFlowUtils';
/* Actions */
import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
} from 'Actions/booking';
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
		isDiscountedFutureProduct: PropTypes.bool,
		onDateChange: PropTypes.func,
		onTimeChange: PropTypes.func,
		product: PropTypes.object,
		onSlotSelected: PropTypes.func.isRequired,
	};

	onVariantItemClick = (
		variantId,
		selectedDateFromCard,
		selectedTimeFromCard,
	) => {
		const {
			onVariantClick,
			id,
			params: { lang },
			selectedDate,
			isDiscountedFutureProduct,
			onDateChange,
			onTimeChange,
			product,
			pricing,
			onSlotSelected,
		} = this.props;
		onVariantClick(id, variantId);
		if (isDiscountedFutureProduct) {
			onDateChange({ id, date: selectedDateFromCard });
			onTimeChange({ id, time: selectedTimeFromCard });
			onSlotSelected(
				product,
				pricing,
				Number(variantId),
				selectedTimeFromCard,
			);
		}
		const stage = BOOKING_FLOW_STAGE.SELECT;
		const subStage = isDiscountedFutureProduct
			? BOOKING_FLOW_SUBSTAGE.PAX
			: BOOKING_FLOW_SUBSTAGE.TIME;
		bookingFlowPush({
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTimeFromCard,
			variantId,
		});
	};

	getVariantsHTML = () => {
		const {
			id,
			selectedDate,
			pricing,
			getNextAvailableDate,
			onClickNextAvailableDate,
			isDiscountedFutureProduct,
		} = this.props;
		if (
			(!pricing || !selectedDate) &&
			(!pricing || !isDiscountedFutureProduct)
		) {
			return (
				<span>The product doesn't have any available inventory.</span>
			);
		}
		const { inventoryStructure, tourMap, inventoryMap } = pricing;
		const variantList = getVariantList(
			pricing,
			selectedDate,
			isDiscountedFutureProduct,
		);
		return variantList.map(
			({
				id: variantId,
				isAvailable,
				nextAvailable,
				nextAvailableJsDate,
			}) => {
				const tour = tourMap.getIn([variantId, 0]);
				let inventory =
					isAvailable && !isDiscountedFutureProduct
						? inventoryMap.getIn([selectedDate, variantId, 0])
						: {};
				if (isDiscountedFutureProduct) {
					inventoryMap.forEach(inv => {
						if (inv.has(variantId)) {
							inventory = inv.getIn([variantId, 0]);
							return false;
						}
						return true;
					});
				}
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
	const { id, router } = ownProps;
	const { selectedDate } = StateUtils.getBooking(state, id);
	const pricing = StateUtils.getPricing(state, id);
	const product = StateUtils.getProduct(state, id);
	return {
		selectedDate,
		pricing,
		product,
		params: router.query,
	};
};

const mapDispatchToProps = dispatch => ({
	onVariantClick(id, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
	},
	getNextAvailableDate({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
	onSlotSelected(product, pricing, tourId, time) {
		const { id } = product;
		dispatch(setBookingSlot({ id, pricing, tourId, time }));
	},
});

const VariantSelectionListPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(VariantSelectionList),
);
export default VariantSelectionListPage;
