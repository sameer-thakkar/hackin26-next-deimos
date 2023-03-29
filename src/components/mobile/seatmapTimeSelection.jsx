import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import { trackBookingFlowCTAClick, trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { isServer } from 'Utils/envUtils';
import {
	checkIfClassNameExistsInList,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';
import { getDistinctTimes } from 'Utils/pricingUtils';
import { getAvailableTourId } from 'Utils/seatmapUtils';
import { getDomainConfig } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { SEATMAP_RESIZE_THRESHOLD } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';

import { notify } from '../common/notify';
import PageLoader from '../common/pageLoader';
import TourTimeSelectionBase from '../common/tourTimeSelection';

import SeatmapSeatsColumn from './seatmapSeatsColumn';

const SeatmapWrapper = styled.div`
	height: 100%;
	margin-top: ${({ seatsSelected }) => (seatsSelected ? '-7.2rem' : '0')};
`;
class SeatmapTimeSelection extends TourTimeSelectionBase {
	state = {
		isUndoMode: false,
		allSelectedSeats: new Set(),
		iframeResized: false,
	};

	seatmapListener = {
		iframeInitCompleted: () => {
			const iframeWindow = this.seatmapIframe.contentWindow;
			this.seatmapIframe.height = iframeWindow.outerHeight;
			this.seatmapIframe.width = iframeWindow.outerWidth;

			const {
				product: { currency },
				date,
				filteredTime: time,
			} = this.props;
			if (time && iframeWindow) {
				iframeWindow.initPlugin({
					date,
					time,
					currencyCode: currency ? currency?.code : null,
					deviceType: 'MOBILE',
				});
			}
		},

		onSeatAdded: seat => {
			const {
				product: { id },
				pricing,
				mbName,
			} = this.props;
			const { seatCode, seatSection, description, price, discounted } =
				seat;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_SELECTED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				[ANALYTICS_PROPERTIES.SEAT.NUMBER]: seatCode,
				[ANALYTICS_PROPERTIES.SEAT.SECTION]: seatSection,
				[ANALYTICS_PROPERTIES.SEAT.RESTRICTED]: !!description,
				[ANALYTICS_PROPERTIES.SEAT.RESTRICTION_REASON]: description,
				[ANALYTICS_PROPERTIES.SEAT.PRICE]: price,
				[ANALYTICS_PROPERTIES.SEAT.DISCOUNTED]: discounted,
			});
			this.setState({
				lastAddedSeat: seat,
				allSelectedSeats: new Set(
					this.state.allSelectedSeats.add(seat.id),
				),
			});
		},

		onSeatRemoved: seat => {
			const {
				product: { id },
				pricing,
				mbName,
			} = this.props;
			const { seatCode, seatSection, description, price, discounted } =
				seat;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_UNSELECTED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				[ANALYTICS_PROPERTIES.SEAT.NUMBER]: seatCode,
				[ANALYTICS_PROPERTIES.SEAT.SECTION]: seatSection,
				[ANALYTICS_PROPERTIES.SEAT.RESTRICTED]: !!description,
				[ANALYTICS_PROPERTIES.SEAT.RESTRICTION_REASON]: description,
				[ANALYTICS_PROPERTIES.SEAT.PRICE]: price,
				[ANALYTICS_PROPERTIES.SEAT.DISCOUNTED]: discounted,
			});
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
			this.props.onSeatMapChange({ seatMapInfo: seatsSelected });
		},

		onPriceListClicked: () => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.LIST_CLICKED,
			});
		},

		onPriceListOpened: () => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.PRICE_LIST_OPENED,
			});
		},

		onPriceListClosed: () => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.PRICE_LIST_CLOSED,
			});
		},

		onApplyFilterClicked: numberOfPricesSelected => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.APPLY_FILTER_CLICKED,
				[ANALYTICS_PROPERTIES.SEAT.NUMBER_OF_PRICES]:
					numberOfPricesSelected,
			});
		},

		onClearFilterClicked: () => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.CLEAR_FILTER_CLICKED,
			});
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
					currencyCode: currency ? currency?.code : null,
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

		onZoomLevelChanged: () => {
			const {
				product: { id },
				pricing,
				mbName,
			} = this.props;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.ZOOMED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
			});
		},

		onZoomInDoubleClick: () => {},

		onZoomInButtonClick: () => {},

		onZoomOutButtonClick: () => {},

		onZoomResetButtonClick: () => {
			const {
				product: { id },
				pricing,
				mbName,
			} = this.props;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.RESET_ZOOM_CLICK,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
			});
		},

		onPriceFilterClick: filters => {
			const stringifiedPriceFilters = filters.map(String);
			const {
				product: { id },
				pricing,
				mbName,
			} = this.props;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_TYPE_CHECKBOX_CLICK,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				[ANALYTICS_PROPERTIES.SEAT.ARRAY]: stringifiedPriceFilters,
			});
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
			const tour = tourMap?.[String(tourId)]?.[0];
			const variantId = tour?.variantId;
			this.setState(() => ({
				seatmapLoadStartedTimestamp: Date.now(),
			}));
			onSlotChange({
				time: filteredTime,
				tourId,
			});
			onVariantChange({ id, variantId, defaultSelection: true }, false);
		}
		const elem = this.selfRef.current;
		if (!isServer()) {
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
		const { selectedSeatsValidationDetails, onSeatMapChange } = this.props;
		const {
			additionalPopupNodeLoaded,
			currentSelectedSeats,
			iframeResized,
			seatmapLoaded,
			toastMessageShown,
		} = this.state;
		const { isFetching, isSelectedSeatsValid } =
			selectedSeatsValidationDetails;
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
			selectedSeatsValidationDetails !==
			prevProps.selectedSeatsValidationDetails
		) {
			if (!isFetching && !isSelectedSeatsValid && !toastMessageShown) {
				const { invalidBookableFromSelectedSeats } =
					selectedSeatsValidationDetails;
				const errorSeat = Object.keys(
					invalidBookableFromSelectedSeats ?? {},
				)[0];
				const { unvalidityReason } =
					invalidBookableFromSelectedSeats[errorSeat];
				const errorMessage =
					strings.SEATMAP_SEATS_SELECTION[
						unvalidityReason ?? 'ERROR_MESSAGE'
					];

				this.setState(
					{
						toastMessageShown: true,
						nextButtonClicked: false,
					},
					() => {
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
					seatMapInfo: currentSelectedSeats,
				});
			}
		}

		if (
			prevState.additionalPopupNodeLoaded !== additionalPopupNodeLoaded &&
			additionalPopupNodeLoaded
		) {
			const elem = this.selfRef && this.selfRef.current;
			const additionalPopUpNode = getNodeFromClassName(
				'webengage-push-down',
			);
			let additionalPopUpHeight =
				getHeightForContainerInPixels(additionalPopUpNode);
			const heightChangeInterval = setInterval(() => {
				const newAdditionalPopUpHeight =
					getHeightForContainerInPixels(additionalPopUpNode);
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
		const { seatmapLoadStartedTimestamp } = this.state;
		const iframeWindow = this.seatmapIframe.contentWindow;
		if (this.props.filteredTime && iframeWindow) {
			iframeWindow.init(listenerObject);
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEATMAP_IFRAME_LOADED,
				[ANALYTICS_PROPERTIES.LOAD_TIME]:
					Date.now() - seatmapLoadStartedTimestamp,
			});
		}
	};

	onIframeResized = () => {
		const iframeWindow = this.seatmapIframe.contentWindow;
		const newHeight = iframeWindow.outerHeight;
		const newWidth = iframeWindow.outerWidth;
		if (
			Math.abs(newHeight - this.seatmapIframe.height) >
				SEATMAP_RESIZE_THRESHOLD ||
			Math.abs(newWidth - this.seatmapIframe.width) >
				SEATMAP_RESIZE_THRESHOLD
		) {
			this.refreshTime = Date.now();
			this.forceUpdate();
			this.setState({
				iframeResized: true,
			});
		}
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
			pricing,
			onSeatMapChange,
			mbName,
		} = this.props;
		const { id, selectedTime, selectedDate, selectedTourId } = booking;
		const { venueId } = product;
		if (
			this.seatmapIframe &&
			this.seatmapIframe.contentWindow &&
			currentSelectedSeats &&
			currentSelectedSeats.length > 0
		) {
			trackBookingFlowCTAClick({
				label: EN.NEXT,
				tgid: product.id,
				flowType: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				drawerType: 'Selected Seats Drawer',
			});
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
		}
	};

	enableUndoMode = val => {
		this.setState({
			isUndoMode: val,
		});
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
			product,
			mbName,
			booking,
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
		const allTimeSlots = getDistinctTimes(pricing?.availabilities, {
			date,
		});
		const showFilters = allTimeSlots.length > 1;
		return (
			<div
				className={`tour-time-selection-wrapper${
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
						<SeatmapWrapper seatsSelected={seats?.length > 0}>
							{/* have date & filtered-time as a key to force re-render on change of date or time */}
							<div className='seatmap-wrapper'>
								<iframe
									title='Seat Selection'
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
										this.onIframeLoaded(
											this.seatmapListener,
										);
									}}
								/>
							</div>
						</SeatmapWrapper>
					</div>
					{seatmapLoaded && seats?.length ? (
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
							pricing={pricing}
							product={product}
							mbName={mbName}
							booking={booking}
						/>
					) : null}
				</div>
			</div>
		);
	}
}

const mapStateToProps = state => {
	const { name } = getDomainConfig(state);
	return { mbName: name };
};

export default connect(
	mapStateToProps,
	null,
)(withCookies(SeatmapTimeSelection));
