import React from 'react';
import PropTypes from 'prop-types';
import SeatmapSeatDetails from './seatmapSeatDetails';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { getTotalPriceOfSeats } from 'Utils/breakupUtils';

class SeatmapSeatsColumn extends React.Component {
	static propTypes = {
		inventoryMap: PropTypes.object,
		selectedSeats: PropTypes.array.isRequired,
		currency: PropTypes.string.isRequired,
		onSeatRemoved: PropTypes.func.isRequired,
		onNextClick: PropTypes.func.isRequired,
	};

	componentDidUpdate(prevProps) {
		if (prevProps.selectedSeats.length < this.props.selectedSeats.length) {
			this.seatsWrapper.scrollTop = this.seatsWrapper.scrollHeight;
		}
	}

	getSeats(seats, currency, onRemoveFunc) {
		return seats
			.map((seat, _index) => {
				const seatCopy = Object.assign({}, seat);
				seatCopy.priceWithCurrency = `${currency}${seat.price}`;
				return seatCopy;
			})
			.map((seat, _index) => {
				const {
					id,
					seatSection,
					seatRow,
					seatNumber,
					priceWithCurrency,
				} = seat;
				return (
					<SeatmapSeatDetails
						id={id}
						seat={seatNumber}
						section={seatSection}
						row={seatRow}
						key={id}
						priceWithCurrency={priceWithCurrency}
						onCloseClick={identity => onRemoveFunc(identity)}
					/>
				);
			});
	}

	render() {
		const {
			selectedSeats,
			currency,
			inventoryMap,
			onSeatRemoved,
			onNextClick,
		} = this.props;
		const totalPrice = getTotalPriceOfSeats(selectedSeats, currency);
		let showText = strings.VPSM_YOUR_SEATS;
		if (!inventoryMap) {
			showText = strings.VPSM_LOADING_SEATS;
		} else if (Object.keys(inventoryMap).length === 0) {
			showText = strings.VPSM_SEAT_SOLD_OUT;
		} else if (totalPrice === '') {
			showText = strings.VPSM_SELECT_SEATS;
		}
		return (
			<div
				className={`seats-column-wrapper ${
					totalPrice === '' ? '' : 'has-seats'
				}`}
			>
				<div className='no-seats-wrapper'>
					<LSpan>{showText}</LSpan>
				</div>
				<div
					className='seats-wrapper'
					ref={node => {
						this.seatsWrapper = node;
					}}
				>
					{this.getSeats(selectedSeats, currency, onSeatRemoved)}
				</div>
				<div
					className={`next-button ${
						totalPrice === '' ? '' : 'selectable'
					}`}
					onClick={onNextClick}
				>
					<span>
						{totalPrice === '' ? '' : `${totalPrice} | `} NEXT
					</span>
				</div>
			</div>
		);
	}
}

export default SeatmapSeatsColumn;
