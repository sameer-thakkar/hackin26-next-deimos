import React from 'react';
import { fromJS } from 'immutable';
import { withCookies } from 'react-cookie';
import VariantTimeSelectionBase from 'Components/common/variantTimeSelection';
import PageLoader from 'Components/core/common/pageLoader';
import SeatmapSeatsColumn from './seatmapSeatsColumn';
import PricingUtils from 'Utils/pricingUtils';
import Analytics from 'Utils/analytics';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { EXPERIMENTS, VARIANTS } from 'Constants/experiments';
import { resolveBucket } from 'Utils/experiments/experimentUtils';
import SeatmapUtils from 'Utils/seatmapUtils';

class SeatmapTimeSelection extends VariantTimeSelectionBase {
	state = {
		isUndoMode: false,
		allSelectedSeats: new Set(),
		iframeResized: false,
	};

	seatmapListener = {
		iframeInitCompleted: () => {
			const iframeWindow = this.seatmapIframe.contentWindow;
			const { currency } = this.props.product;
			const experiment = EXPERIMENTS.MOBILE_SEATMAP_MINIMAP_EXPERIMENT;
			const variant = resolveBucket(experiment, this.props.cookies);

			if (this.props.filteredTime && iframeWindow) {
				iframeWindow.initPlugin({
					date: this.props.date,
					time: this.props.filteredTime,
					currencyCode: currency ? currency.get('code') : null,
					deviceType: 'MOBILE',
					minimapEnabled: variant === VARIANTS.SHOW_MINIMAP,
				});
			}
		},

		onSeatAdded: seat => {
			this.setState({
				lastAddedSeat: seat,
				allSelectedSeats: new Set(
					this.state.allSelectedSeats.add(seat.id),
				),
			});
		},

		onSeatRemoved: seat => {
			this.setState({
				lastRemovedSeat: seat,
			});
		},

		onSeatSelectionChanged: seatsSelected => {
			this.setState({
				currentSelectedSeats: seatsSelected,
			});
		},

		onSeatSelectionSubmitted: seatsSelected => {
			this.props.onSeatMapChange({ seatMapInfo: fromJS(seatsSelected) });
		},

		initializingSeatmapStarted: () => {},

		initializingSeatmapCompleted: () => {
			const iframeWindow = this.seatmapIframe.contentWindow;
			const { filteredTime, date, product } = this.props;
			const { currency } = product;

			if (filteredTime && iframeWindow) {
				iframeWindow.setInventorySlot({
					date,
					time: filteredTime,
					currencyCode: currency ? currency.get('code') : null,
				});
			}
		},

		inventoryUpdateStarted: () => {},

		inventoryUpdateCompleted: (inventoryMap, currency) => {
			this.setState({
				seatmapLoaded: true,
				currentInventoryMap: inventoryMap,
				currentCurrency: currency,
			});
		},

		onZoomLevelChanged: () => {},

		onZoomInDoubleClick: () => {},

		onZoomInButtonClick: () => {},

		onZoomOutButtonClick: () => {},

		onZoomResetButtonClick: () => {},

		onPriceFilterClick: filters => {
			this.setState({
				currentAppliedFilters: filters,
			});
		},

		onSeatsViewExpanded: () => {},
	};

	refreshTime = Date.now();

	componentDidMount() {
		const { onSlotChange, filteredTime, date, pricing } = this.props;
		window.addEventListener('resize', this.onIframeResized);
		if (date && filteredTime) {
			onSlotChange({
				time: filteredTime,
				tourId: SeatmapUtils.getAvailableTourId(
					{ time: filteredTime, date },
					pricing,
				),
			});
		}
	}

	componentDidUpdate(prevProps, prevState) {
		const { booking } = this.props;
		const {
			currentIventoryMap,
			currentAppliedFilters,
			currentSelectedSeats,
			iframeResized,
			seatmapLoaded,
		} = this.state;
		const { selectedTime, selectedDate } = booking;
		if (
			iframeResized &&
			seatmapLoaded &&
			this.seatmapIframe.contentWindow &&
			this.seatmapIframe.contentWindow.addSeat
		) {
			this.setState(
				{
					iframeResized: false,
				},
				() => {
					this.refillSeats(currentSelectedSeats);
				},
			);
		}
		if (
			selectedTime !== prevProps.booking.get('selectedTime') ||
			selectedDate !== prevProps.booking.get('selectedDate') ||
			currentIventoryMap !== prevState.currentInventoryMap ||
			currentAppliedFilters !== prevState.currentAppliedFilters
		) {
			this.sendAnalyticsEvent();
		}
	}

	componentWillUnmount() {
		window.removeEventListener('resize', this.onIframeResized);
	}

	onIframeLoaded = listenerObject => {
		const iframeWindow = this.seatmapIframe.contentWindow;
		if (this.props.filteredTime && iframeWindow) {
			iframeWindow.init(listenerObject);
		}
	};

	onIframeResized = () => {
		this.refreshTime = Date.now();
		this.forceUpdate();
		this.setState({
			iframeResized: true,
		});
	};

	removedSeatWithId = id => {
		const { currentSelectedSeats } = this.state || {};
		if (
			this.seatmapIframe &&
			this.seatmapIframe.contentWindow &&
			currentSelectedSeats
		) {
			this.seatmapIframe.contentWindow.removeSeat(id);
		}
	};

	addSeatWithId = id => {
		const { currentSelectedSeats } = this.state || {};
		if (
			this.seatmapIframe &&
			this.seatmapIframe.contentWindow &&
			currentSelectedSeats
		) {
			this.seatmapIframe.contentWindow.addSeat(id);
		}
	};

	submittingSeatsUsingColumn = () => {
		const { currentSelectedSeats } = this.state || {};
		if (
			this.seatmapIframe &&
			this.seatmapIframe.contentWindow &&
			currentSelectedSeats &&
			currentSelectedSeats.length > 0
		) {
			this.props.onSeatMapChange({
				seatMapInfo: fromJS(currentSelectedSeats),
			});
		}
	};

	enableUndoMode = val => {
		this.setState({
			isUndoMode: val,
		});
	};

	sendAnalyticsEvent = () => {
		const { booking } = this.props;
		const {
			currentInventoryMap,
			currentCurrency,
			currentAppliedFilters,
		} = this.state;
		const { id, selectedTime, selectedDate } = booking;
		const currencyCode = currentCurrency ? currentCurrency.localSymbol : '';
		const priceSeatMapping = [];
		const appliedFilters = currentAppliedFilters;
		if (currentInventoryMap) {
			const structuredSeatMap = fromJS(
				Object.values(currentInventoryMap),
			).groupBy(x => x.price);
			structuredSeatMap.forEach((seat, index) => {
				priceSeatMapping.push({
					[`${currencyCode}${index}`]: seat.size,
				});
			});
		}
		if (selectedTime && selectedTime && currentInventoryMap) {
			// Analytics Mobile Events # Experience Selected: SEATMAP FLOW
			Analytics.trackEvent({
				eventName: 'Experience Selected',
				tourGroupId: id,
				date: selectedDate,
				time: selectedTime,
				seatFilterList: priceSeatMapping,
				filters: appliedFilters,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
			});
		}
	};

	refillSeats = seatsSelected => {
		seatsSelected.forEach(seat => {
			this.addSeatWithId(seat.id);
		});
	};

	render() {
		const { pricing, date, filteredTime, seatSVG } = this.props;
		const { seatmapEmbeddedUrl } = pricing;
		const {
			currentSelectedSeats: seats,
			currentCurrency: currency,
			currentInventoryMap: inventoryMap,
			lastRemovedSeat,
			lastAddedSeat,
			seatmapLoaded,
		} = this.state;
		const allTimeSlots = PricingUtils.getDistinctTimes(
			pricing.get('inventoryList'),
			{ date },
		);
		const showFilters = allTimeSlots.size > 1;
		return (
			<div
				className={`variant-time-selection-wrapper${
					seatSVG ? ' seat-list' : ''
				}${seatSVG || showFilters ? ' time-list' : ''}`}
			>
				{!seatmapLoaded ? <PageLoader /> : null}
				<div
					className={
						'seatmap-time-selection-wrapper has-seats-column'
					}
				>
					<div className='seatmap-times-wrapper'>
						{/* have date & filtered-time as a key to force re-render on change of date or time */}
						<div className='seatmap-wrapper'>
							<iframe
								style={{
									visibility: seatmapLoaded
										? 'visible'
										: 'hidden',
								}}
								marginWidth='0'
								marginHeight='0'
								frameBorder='0'
								scrolling='no'
								key={`${date}-${filteredTime}-${this.refreshTime}`}
								src={seatmapEmbeddedUrl}
								ref={node => (this.seatmapIframe = node)}
								onLoad={() => {
									this.onIframeLoaded(this.seatmapListener);
								}}
							/>
						</div>
					</div>
					{seatmapLoaded ? (
						<SeatmapSeatsColumn
							selectedSeats={seats || []}
							inventoryMap={inventoryMap}
							currency={
								currency ? currency.localSymbol || '$' : '$'
							}
							onSeatRemoved={id => this.removedSeatWithId(id)}
							onSeatAdd={id => this.addSeatWithId(id)}
							onNextClick={this.submittingSeatsUsingColumn}
							lastRemovedSeat={lastRemovedSeat}
							lastAddedSeat={lastAddedSeat}
							enableUndoMode={this.enableUndoMode}
							isUndoMode={this.state.isUndoMode}
						/>
					) : null}
				</div>
			</div>
		);
	}
}

export default withCookies(SeatmapTimeSelection);
