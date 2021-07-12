import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { shouldShowFreeAudioguide } from 'Utils/tourUtils';
import {
	getBooking,
	getPricing,
	getProduct,
	getSandboxID,
} from 'Utils/stateUtils';
import { bookingFlowPush, getTourList } from 'Utils/bookingFlowUtils';
import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import TourItem from './tourItem';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';

class TourSelectionList extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object,
		selectedDate: PropTypes.string,
		onTourClick: PropTypes.func.isRequired,
		setBookingVariant: PropTypes.func.isRequired,
		getNextAvailableDate: PropTypes.func,
		onClickNextAvailableDate: PropTypes.func,
		params: PropTypes.object.isRequired,
		isDiscountedFutureProduct: PropTypes.bool,
		onDateChange: PropTypes.func,
		onTimeChange: PropTypes.func,
		product: PropTypes.object,
		onSlotSelected: PropTypes.func.isRequired,
	};

	onTourItemClick = (
		tourId,
		variantId,
		selectedDateFromCard,
		selectedTimeFromCard,
	) => {
		const {
			id,
			params: { lang },
			selectedDate,
			onTourClick,
			setBookingVariant,
		} = this.props;
		onTourClick(id, tourId);
		setBookingVariant({ id, variantId });
		const stage = BOOKING_FLOW_STAGE.SELECT;
		const subStage = BOOKING_FLOW_SUBSTAGE.TIME;
		bookingFlowPush({
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTimeFromCard,
			tourId,
			variantId,
		});
	};

	getToursHTML = () => {
		const {
			id,
			selectedDate,
			pricing,
			getNextAvailableDate,
			onClickNextAvailableDate,
			isDiscountedFutureProduct,
			hsid,
			product,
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
		const tourList = getTourList(pricing, selectedDate);
		const { allTags: productAllTags } = product;
		return tourList.map(
			({
				id: tourId,
				isAvailable,
				nextAvailable,
				nextAvailableJsDate,
			}) => {
				const tour = tourMap.getIn([String(tourId), 0]);
				const variantId = tour?.get('variantId');
				let inventory =
					isAvailable && !isDiscountedFutureProduct
						? inventoryMap.getIn([selectedDate, tourId, 0])
						: {};
				if (isDiscountedFutureProduct) {
					inventoryMap.forEach(inv => {
						if (inv.has(tourId)) {
							inventory = inv.getIn([tourId, 0]);
							return false;
						}
						return true;
					});
				}
				return (
					<TourItem
						id={id}
						key={tourId}
						tour={tour}
						inventory={inventory}
						isAvailable={isAvailable}
						nextAvailable={nextAvailable}
						nextAvailableJsDate={nextAvailableJsDate}
						tourId={tourId}
						variantId={variantId}
						onTourItemClick={this.onTourItemClick}
						onClickNextAvailableDate={onClickNextAvailableDate}
						inventoryStructure={inventoryStructure}
						selectedDate={selectedDate}
						getNextAvailableDate={getNextAvailableDate}
						showFreeAGContent={shouldShowFreeAudioguide({
							tourId,
							productAllTags,
							hsid,
						})}
					/>
				);
			},
		);
	};

	render = () => (
		<div className='tour-selection-page-wrapper'>{this.getToursHTML()}</div>
	);
}

const mapStateToProps = (state, ownProps) => {
	const { id, router } = ownProps;
	const { selectedDate } = getBooking(state, id);
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	return {
		selectedDate,
		pricing,
		product,
		params: router.query,
		hsid: getSandboxID(state),
	};
};

const mapDispatchToProps = dispatch => ({
	onTourClick(id, tourId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
	},
	setBookingVariant({ id, variantId }) {
		dispatch(setBookingVariantId({ id, variantId: Number(variantId) }));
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

const TourSelectionListPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(TourSelectionList),
);
export default TourSelectionListPage;
