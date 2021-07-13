import React from 'react';
import { fromJS } from 'immutable';
import withCookies from 'HOC/withCookies';
import TourTimeSelectionBase from '../common/tourTimeSelection';
import { log } from 'Utils/logUtils';
import { getAvailableTourId } from 'Utils/seatmapUtils';
import PageLoader from '../common/pageLoader';
import SeatmapSeatsColumn from './seatmapSeatsColumn';
import { trackEvent } from 'Utils/analytics';
import { notify } from '../common/notify';
import { strings } from 'Constants/strings';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

class SeatmapTimeSelection extends TourTimeSelectionBase {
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
			const {
				product: { id },
			} = this.props;
			trackEvent({
				eventName: 'Experience Seat Selected',
				'Tour Group ID': id,
			});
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
			onVariantChange,
			filteredTime,
			date,
			pricing,
			booking: { id },
			cookies,
		} = this.props;
		const { tourMap } = pricing;
		window.addEventListener('resize', this.onIframeResized);
		if (date && filteredTime) {
			const tourId = getAvailableTourId(
				{ time: filteredTime, date },
				pricing,
			);
			const tour = tourMap.getIn([String(tourId), 0]);
			const variantId = tour?.get('variantId');
			onSlotChange({
				time: filteredTime,
				tourId,
			});
			onVariantChange({ id, variantId }, false);
		}
		const experimentName = 'SEATS_SELECTION_VALIDATION';
		this.triggerSeatsValidation =
			getABTestingVariant(experimentName, cookies) === 'SHOW';
	}

	componentWillReceiveProps(nextProps) {
		const {
			filteredTime,
			date,
			onSlotChange,
			onVariantChange,
			pricing: { tourMap },
			booking: { id },
		} = this.props;
		if (nextProps.date && nextProps.filteredTime) {
			if (
				filteredTime !== nextProps.filteredTime ||
				date !== nextProps.date
			) {
				this.setState({
					currentInventoryMap: null,
					currentCurrency: null,
					currentSelectedSeats: null,
				});
				const tourId = getAvailableTourId(
					{ time: nextProps.filteredTime, date: nextProps.date },
					nextProps.pricing,
				);
				const tour = tourMap.getIn([String(tourId), 0]);
				const variantId = tour?.get('variantId');
				onSlotChange({
					time: nextProps.filteredTime,
					tourId,
				});
				onVariantChange({ id, variantId }, false);
			}
		}
	}

	componentDidUpdate(prevProps) {
		const { selectedSeatsValidationDetails, onSeatMapChange } = this.props;
		const { currentSelectedSeats, toastMessageShown } = this.state || {};
		const {
			isFetching,
			isSelectedSeatsValid,
		} = selectedSeatsValidationDetails;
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
						trackEvent({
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
		log('iframe resized');
		this.refreshTime = Date.now();
		this.forceUpdate();
	};

	removedSeatWithId = id => {
		const { onDeleteSeatFromSelectedSeatsValidationDetails } = this.props;
		notify.show(strings.VPSM_SEAT_REMOVED, 'success', 2000);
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
								title='Seat Selection'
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
