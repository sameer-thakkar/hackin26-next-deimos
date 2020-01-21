import React from 'react';
import PropTypes from 'prop-types';
import SeatmapSeatDetails from './seatmapSeatDetails';
import Conditional from 'Components/core/common/conditional';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import SeatmapUtils from 'Utils/seatmapUtils';

class SeatmapSeatsColumn extends React.Component {
	static propTypes = {
		inventoryMap: PropTypes.object,
		selectedSeats: PropTypes.array.isRequired,
		currency: PropTypes.string.isRequired,
		onSeatRemoved: PropTypes.func.isRequired,
		onNextClick: PropTypes.func.isRequired,
		onSeatAdd: PropTypes.func.isRequired,
		lastAddedSeat: PropTypes.object,
		lastRemovedSeat: PropTypes.object,
		enableUndoMode: PropTypes.func,
		isUndoMode: PropTypes.bool,
		invalidBookableFromSelectedSeats: PropTypes.object,
		nextButtonClicked: PropTypes.bool,
		toastMessageShown: PropTypes.bool,
	};

	state = {
		collapsed: true,
		peek: false,
		isSaveState: false,
		previousSelectedSeats: this.props.selectedSeats,
	};

	componentWillUpdate(_nextProps) {
		// NOTE: pausing peek temporarily
		// if (this.props.lastAddedSeat !== nextProps.lastAddedSeat) {
		// 	clearTimeout(this.peekTimeout);
		// 	this.setState({
		// 		peek: true,
		// 		peekSeat: nextProps.lastAddedSeat,
		// 	});
		// 	this.peekTimeout = setTimeout(() => this.setState({
		// 		peek: false,
		// 		peekSeat: null,
		// 	}), 2000);
		// }
	}

	componentDidUpdate(prevProps) {
		const { isUndoMode, toastMessageShown, selectedSeats } = this.props;
		if (isUndoMode && !this.state.isSaveState) {
			this.setState({
				previousSelectedSeats: selectedSeats,
				isSaveState: true,
			});
		}
		if (
			toastMessageShown !== prevProps.toastMessageShown &&
			toastMessageShown
		) {
			this.handleToggleView();
		}
	}

	onSeatRemoved = seatId => {
		this.setState({
			peek: false,
			peekSeat: null,
		});
		this.props.onSeatRemoved(seatId);
	};

	getSeats = () => {
		const { currency, selectedSeats, onSeatAdd } = this.props;
		const { previousSelectedSeats } = this.state;
		const seats = this.state.peek
			? [this.state.peekSeat]
			: previousSelectedSeats;
		const { invalidBookableFromSelectedSeats } = this.props;
		const orderedSeatSelection = SeatmapUtils.getOrderedSeatSelection(
			seats,
			invalidBookableFromSelectedSeats,
		);
		return orderedSeatSelection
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
					color,
					price,
					description,
					netPrice,
				} = seat;
				const isSelectedSeat = selectedSeats.some(
					selectedSeat => selectedSeat.id === id,
				);
				return (
					<SeatmapSeatDetails
						id={id}
						seat={seatNumber}
						section={seatSection}
						row={seatRow}
						key={id}
						isSelectedSeat={isSelectedSeat}
						price={price}
						color={color}
						seatInvalidityDetails={
							invalidBookableFromSelectedSeats &&
							invalidBookableFromSelectedSeats.get(id)
								? invalidBookableFromSelectedSeats.get(id)
								: null
						}
						netPrice={netPrice}
						currency={currency}
						description={description}
						priceWithCurrency={priceWithCurrency}
						onCloseClick={identity => this.onSeatRemoved(identity)}
						onUndoClick={identity => onSeatAdd(identity)}
					/>
				);
			});
	};

	getTotalPriceWithCurrency = (seats, currency) => {
		if (seats && seats.length > 0) {
			let totalPrice = 0;
			for (let i = 0; i < seats.length; i++) {
				totalPrice += parseFloat(seats[i].price);
			}
			return `${currency}${totalPrice.toFixed(2)}`;
		}

		return '';
	};

	handleToggleView = () => {
		const { collapsed } = this.state;
		const { selectedSeats, enableUndoMode } = this.props;
		if (selectedSeats && selectedSeats.length === 0) {
			this.setState({
				collapsed: true,
				peeek: false,
				isSaveState: false,
				previousSelectedSeats: selectedSeats,
			});
		}
		enableUndoMode(!!collapsed);
		this.setState({
			collapsed: !collapsed,
			peek: false,
		});
		if (collapsed) {
			this.setState({
				isSaveState: false,
			});
		}
	};

	closeSeatDetails = () => {
		const { collapsed } = this.state;
		const { selectedSeats, enableUndoMode } = this.props;
		if (selectedSeats && selectedSeats.length === 0) {
			this.setState({
				collapsed: true,
				peeek: false,
				isSaveState: false,
				previousSelectedSeats: selectedSeats,
			});
		}
		enableUndoMode(!!collapsed);
		this.setState({
			collapsed: true,
			isSaveState: false,
		});
	};

	swallowClick = e => {
		e.stopPropagation();
	};

	svg = require('../../../static/svg/feed-page.svg');

	render() {
		const {
			selectedSeats,
			currency,
			inventoryMap,
			nextButtonClicked,
			onNextClick,
		} = this.props;
		const { collapsed, peek, previousSelectedSeats } = this.state;
		const totalPrice = this.getTotalPriceWithCurrency(
			selectedSeats,
			currency,
		);
		let showText = strings.VPSM_YOUR_SEATS;
		if (!inventoryMap) {
			showText = strings.VPSM_LOADING_SEATS;
		} else if (Object.keys(inventoryMap).length === 0) {
			showText = strings.VPSM_SEAT_SOLD_OUT;
		} else if (totalPrice === '') {
			showText = strings.VPSM_YOUR_SEATS;
		} else if (peek) {
			showText = strings.VPSM_SEAT_ADDED;
		}
		const emptyDiv = <div className='white-empty-div' />;
		const showFullView =
			previousSelectedSeats && previousSelectedSeats.length > 3;
		if (
			!collapsed &&
			totalPrice === '' &&
			(previousSelectedSeats &&
				previousSelectedSeats.length === 0 &&
				(selectedSeats && selectedSeats.length === 0))
		) {
			return emptyDiv;
		} else if (collapsed && totalPrice === '') {
			return emptyDiv;
		}

		return (
			<div
				className={`seats-overlay-wrapper ${
					collapsed ? 'collapsed' : 'expanded'
				}  overlay `}
				onClick={collapsed ? null : this.handleToggleView}
			>
				<div
					className={`seats-column-wrapper ${
						totalPrice === '' ? '' : 'has-seats'
					} ${collapsed ? 'collapsed' : 'expanded'} ${
						showFullView && !collapsed
							? 'full-view'
							: 'partial-view'
					}`}
					onClick={collapsed ? null : this.swallowClick}
				>
					<Conditional if={!collapsed || peek}>
						<div
							className={`seats-view ${
								showFullView ? 'full-view' : 'partial-view'
							}`}
						>
							<div className='no-seats-wrapper'>
								<LSpan>{showText}</LSpan>
							</div>
							<div
								className='seat-details-wrapper-close'
								onClick={this.closeSeatDetails}
							>
								<LSpan>{strings.CMN_CLOSE}</LSpan>
							</div>
							<div
								className={`seats-wrapper ${
									showFullView ? 'full-view' : 'partial-view'
								}`}
								ref={node => {
									this.seatsWrapper = node;
								}}
							>
								{this.getSeats()}
							</div>
						</div>
					</Conditional>
					<div className='bottom-bar'>
						<div
							className='seats-view-toggle'
							onClick={this.handleToggleView}
						>
							<div className='num-seats-wrapper'>
								<LSpan className='num-seats'>
									{selectedSeats.length}{' '}
									{selectedSeats.length > 1
										? strings.VP_SEAT.plural
										: strings.VP_SEAT.singular}{' '}
									{totalPrice === ''
										? ''
										: ` | ${totalPrice}`}
								</LSpan>
							</div>
							<div className='details-toggle'>
								<span className='details'>
									{collapsed
										? strings.CMN_DETAILS.view
										: strings.CMN_DETAILS.hide}
								</span>
							</div>
						</div>
						<div
							className={`next-button ${
								totalPrice === '' || nextButtonClicked
									? ''
									: 'core-primary-button selectable'
							}`}
							onClick={onNextClick}
						>
							{nextButtonClicked ? (
								<div className='spinning-loader' />
							) : (
								<LSpan>{strings.CMN_NEXT}</LSpan>
							)}
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export default SeatmapSeatsColumn;
