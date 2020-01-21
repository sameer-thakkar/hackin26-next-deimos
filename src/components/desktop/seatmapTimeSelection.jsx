import React from 'react';
import { fromJS } from 'immutable';
import { withCookies } from 'react-cookie';
import VariantTimeSelectionBase from '../common/variantTimeSelection';
import LogUtils from 'Utils/logUtils';
import SeatmapUtils from 'Utils/seatmapUtils';
import PageLoader from '../core/common/pageLoader';
import SeatmapSeatsColumn from './seatmapSeatsColumn';
import { notify } from 'Utils/notify';
import Analytics from 'Utils/analytics';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

class SeatmapTimeSelection extends VariantTimeSelectionBase {
	seatmapListener = {
		iframeInitCompleted: () => {
			const {
				product: { currency },
				date,
				filteredTime,
			} = this.props;
			const iframeWindow = this.seatmapIframe.contentWindow;

			if (filteredTime && iframeWindow) {
				iframeWindow.initPlugin({
					date,
					time: filteredTime,
					currencyCode: currency ? currency.get('code') : null,
					deviceType: 'DESKTOP',
				});

				this.setState({
					doesAcceptInputFromListener:
						iframeWindow.doesAcceptInputFromListener,
				});
			}
		},

		onSeatAdded: seat => {
			this.setState({
				lastAddedSeat: seat,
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
			const {
				product: { currency },
				date,
				filteredTime,
			} = this.props;
			const iframeWindow = this.seatmapIframe.contentWindow;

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
		const {
			onSlotChange,
			filteredTime,
			date,
			pricing,
			cookies,
		} = this.props;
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
		const experimentName = 'SEATS_SELECTION_VALIDATION';
		this.triggerSeatsValidation =
			getABTestingVariant(experimentName, cookies) === 'SHOW';
		console.log('isSeatValidation', this.triggerSeatsValidation); //eslint-disable-line
	}

	componentWillReceiveProps(nextProps) {
		if (nextProps.date && nextProps.filteredTime) {
			if (
				this.props.filteredTime !== nextProps.filteredTime ||
				this.props.date !== nextProps.date
			) {
				this.setState({
					currentInventoryMap: null,
					currentCurrency: null,
					currentSelectedSeats: null,
				});
				this.props.onSlotChange({
					time: nextProps.filteredTime,
					tourId: SeatmapUtils.getAvailableTourId(
						{ time: nextProps.filteredTime, date: nextProps.date },
						nextProps.pricing,
					),
				});
			}
		}
	}

	componentDidUpdate(prevProps, prevState) {
		const {
			booking,
			selectedSeatsValidationDetails,
			onSeatMapChange,
		} = this.props;
		const {
			currentInventoryMap,
			currentAppliedFilters,
			currentSelectedSeats,
			toastMessageShown,
		} = this.state || {};
		const { selectedTime, selectedDate } = booking;
		const {
			isFetching,
			isSelectedSeatsValid,
		} = selectedSeatsValidationDetails;
		if (
			selectedTime !== prevProps.booking.get('selectedTime') ||
			selectedDate !== prevProps.booking.get('selectedDate') ||
			currentInventoryMap !== prevState.currentInventoryMap ||
			currentAppliedFilters !== prevState.currentAppliedFilters
		) {
			this.sendAnalyticsEvent();
		}
		if (
			selectedSeatsValidationDetails !==
				prevProps.selectedSeatsValidationDetails &&
			this.triggerSeatsValidation
		) {
			if (!isFetching && !isSelectedSeatsValid && !toastMessageShown) {
				this.setState(
					{
						toastMessageShown: true,
						nextButtonClicked: false,
					},
					() => {
						const errorMessage =
							strings.SEATMAP_SEATS_SELECTION.ERROR_MESSAGE;
						Analytics.trackEvent({
							eventName: 'Error Viewed',
							'Error Message': errorMessage,
						});
						notify.show(errorMessage, 'error', 4000);
					},
				);
			}

			if (!isFetching && isSelectedSeatsValid) {
				onSeatMapChange({
					seatMapInfo: fromJS(currentSelectedSeats),
				});
			}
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
		LogUtils.log('iframe resized');
		this.refreshTime = Date.now();
		this.forceUpdate();
	};

	removedSeatWithId = id => {
		const { onDeleteSeatFromSelectedSeatsValidationDetails } = this.props;
		notify.show('Seat Removed', 'success', 2000);
		const { currentSelectedSeats } = this.state || {};
		if (
			this.seatmapIframe &&
			this.seatmapIframe.contentWindow &&
			currentSelectedSeats
		) {
			onDeleteSeatFromSelectedSeatsValidationDetails(id);
			this.seatmapIframe.contentWindow.removeSeat(id);
		}
	};

	submittingSeatsUsingColumn = () => {
		const { currentSelectedSeats } = this.state || {};
		const {
			onFetchSelectedSeatsValidationDetails,
			booking,
			product,
			onSeatMapChange,
		} = this.props;
		const { id, selectedTime, selectedDate, selectedTourId } = booking;
		const { venueId } = product;
		if (
			this.seatmapIframe &&
			this.seatmapIframe.contentWindow &&
			currentSelectedSeats &&
			currentSelectedSeats.length > 0
		) {
			if (this.triggerSeatsValidation) {
				this.setState(
					{
						nextButtonClicked: true,
						toastMessageShown: false,
					},
					() => {
						onFetchSelectedSeatsValidationDetails({
							id,
							venueId,
							tourId: selectedTourId,
							inventoryDate: selectedDate,
							inventoryTime: selectedTime,
							bookableIds: currentSelectedSeats.map(
								bookable => bookable.id,
							),
						});
					},
				);
			} else {
				onSeatMapChange({
					seatMapInfo: fromJS(currentSelectedSeats),
				});
			}
		}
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
			const structuredSeatmap = fromJS(
				Object.values(currentInventoryMap),
			).groupBy(x => x.price);
			structuredSeatmap.forEach((seat, index) => {
				priceSeatMapping.push({
					[`${currencyCode}${index}`]: seat.size,
				});
			});
		}
		if (selectedTime && selectedDate && currentInventoryMap) {
			// Analytics Desktop Events # Experience Selected: SEATMAP FLOW
			Analytics.trackEvent({
				eventName: 'Experience Selected',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				seatFilterList: priceSeatMapping,
				filters: appliedFilters,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
			});
		}
	};

	render() {
		const {
			pricing,
			date,
			filteredTime,
			selectedSeatsValidationDetails: {
				modifiedInvalidBookableFromSelectedSeats,
			},
		} = this.props;
		const { seatmapEmbeddedUrl } = pricing;
		const {
			currentSelectedSeats: seats,
			currentCurrency: currency,
			currentInventoryMap: inventoryMap,
			seatmapLoaded,
			nextButtonClicked,
		} = this.state;
		return (
			<div className={'seatmap-time-selection-wrapper has-seats-column'}>
				{!seatmapLoaded ? <PageLoader /> : null}
				<div className='seatmap-times-wrapper'>
					{filteredTime ? (
						/* have date & filtered-time as a key to force re-render on change of date or time */
						<div className='seatmap-wrapper'>
							<iframe
								marginWidth='0'
								marginHeight='0'
								frameBorder='0'
								key={`${date}-${filteredTime}-${this.refreshTime}`}
								src={seatmapEmbeddedUrl}
								ref={node => (this.seatmapIframe = node)}
								onLoad={() => {
									this.onIframeLoaded(this.seatmapListener);
								}}
							/>
						</div>
					) : (
						<PageLoader />
					)}
					{seatmapLoaded ? (
						<SeatmapSeatsColumn
							selectedSeats={seats || []}
							inventoryMap={inventoryMap}
							currency={
								currency ? currency.localSymbol || '$' : '$'
							}
							invalidBookableFromSelectedSeats={
								modifiedInvalidBookableFromSelectedSeats
							}
							nextButtonClicked={nextButtonClicked}
							onSeatRemoved={this.removedSeatWithId}
							onNextClick={this.submittingSeatsUsingColumn}
						/>
					) : (
						<div className='seats-column-wrapper' />
					)}
				</div>
			</div>
		);
	}
}

export default withCookies(SeatmapTimeSelection);
