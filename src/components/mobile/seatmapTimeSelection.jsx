import React from 'react';
import { fromJS } from 'immutable';
import { withCookies } from 'react-cookie';
import VariantTimeSelectionBase from 'Components/common/variantTimeSelection';
import PageLoader from 'Components/core/common/pageLoader';
import SeatmapSeatsColumn from './seatmapSeatsColumn';
import PricingUtils from 'Utils/pricingUtils';
import Analytics from 'Utils/analytics';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import SeatmapUtils from 'Utils/seatmapUtils';
import { notify } from 'Components/core/common/notify';
import { strings } from 'Constants/strings';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import Gen from 'Utils/gen';
import EnvUtils from 'Utils/envUtils';
import { checkIfClassNameExistsInList } from 'Utils/domUtils';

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
			if (this.props.filteredTime && iframeWindow) {
				iframeWindow.initPlugin({
					date: this.props.date,
					time: this.props.filteredTime,
					currencyCode: currency ? currency.get('code') : null,
					deviceType: 'MOBILE',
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
		const elem = this.selfRef.current;
		if (!EnvUtils.isServer()) {
			const observer = new MutationObserver(
				(mutationsList, observerRef) => {
					mutationsList.forEach(mutation => {
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								mutation.removedNodes,
								'webengage-push-down',
							)
						) {
							if (elem) elem.style.top = '5em';
							observerRef.disconnect();
						}
						const addedNodes = mutation.addedNodes;
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								addedNodes,
								'webengage-push-down',
							)
						) {
							this.setState({
								additionalPopupNodeLoaded: true,
							});
						}
					});
				},
			);
			observer.observe(document, {
				childList: true,
				subtree: true,
				attributes: true,
				characterData: false,
			});
		}
	}

	componentDidUpdate(prevProps, prevState) {
		const {
			booking,
			selectedSeatsValidationDetails,
			onSeatMapChange,
		} = this.props;
		const {
			additionalPopupNodeLoaded,
			currentIventoryMap,
			currentAppliedFilters,
			currentSelectedSeats,
			iframeResized,
			seatmapLoaded,
			toastMessageShown,
		} = this.state;
		const { selectedTime, selectedDate } = booking;
		const {
			isFetching,
			isSelectedSeatsValid,
		} = selectedSeatsValidationDetails;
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
						Analytics.trackEvent({
							eventName: 'Error Viewed',
							'Error Message':
								strings.SEATMAP_SEATS_SELECTION.ERROR_MESSAGE,
						});
						notify.show(
							strings.SEATMAP_SEATS_SELECTION.ERROR_MESSAGE,
							'error',
							4000,
						);
					},
				);
			}

			if (!isFetching && isSelectedSeatsValid) {
				onSeatMapChange({
					seatMapInfo: fromJS(currentSelectedSeats),
				});
			}
		}

		if (
			prevState.additionalPopupNodeLoaded !== additionalPopupNodeLoaded &&
			additionalPopupNodeLoaded
		) {
			const elem = this.selfRef && this.selfRef.current;
			const additionalPopUpNode = Gen.getNodeFromClassName(
				'webengage-push-down',
			);
			let additionalPopUpHeight = Gen.getHeightForContainerInPixels(
				additionalPopUpNode,
			);
			const heightChangeInterval = setInterval(() => {
				const newAdditionalPopUpHeight = Gen.getHeightForContainerInPixels(
					additionalPopUpNode,
				);
				if (
					newAdditionalPopUpHeight === additionalPopUpHeight &&
					newAdditionalPopUpHeight
				) {
					clearInterval(heightChangeInterval);
				}
				if (elem) {
					elem.style.top = `calc(5em + ${newAdditionalPopUpHeight}px)`;
				}
				additionalPopUpHeight = newAdditionalPopUpHeight;
			}, 25);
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
		const { onDeleteSeatFromSelectedSeatsValidationDetails } = this.props;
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
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				seatFilterList: priceSeatMapping,
				filters: appliedFilters,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
			});
		}
	};

	refillSeats = seatsSelected => {
		if (seatsSelected && seatsSelected.length > 0) {
			seatsSelected.forEach(seat => {
				this.addSeatWithId(seat.id);
			});
		}
	};

	selfRef = React.createRef();

	render() {
		const {
			pricing,
			date,
			filteredTime,
			seatSVG,
			selectedSeatsValidationDetails: {
				modifiedInvalidBookableFromSelectedSeats,
			},
		} = this.props;
		const { seatmapEmbeddedUrl } = pricing;
		const {
			currentSelectedSeats: seats,
			currentCurrency: currency,
			currentInventoryMap: inventoryMap,
			lastRemovedSeat,
			lastAddedSeat,
			seatmapLoaded,
			toastMessageShown,
			nextButtonClicked,
			isUndoMode,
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
					<div className='seatmap-times-wrapper' ref={this.selfRef}>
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
							invalidBookableFromSelectedSeats={
								modifiedInvalidBookableFromSelectedSeats
							}
							onNextClick={this.submittingSeatsUsingColumn}
							lastRemovedSeat={lastRemovedSeat}
							lastAddedSeat={lastAddedSeat}
							nextButtonClicked={nextButtonClicked}
							toastMessageShown={toastMessageShown}
							enableUndoMode={this.enableUndoMode}
							isUndoMode={isUndoMode}
						/>
					) : null}
				</div>
			</div>
		);
	}
}

export default withCookies(SeatmapTimeSelection);
