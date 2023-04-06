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

const SeatmapWrapper = styled.div<{ seatsSelected?: boolean }>`
	height: 100%;
	margin-top: ${({ seatsSelected }) => (seatsSelected ? '-7.2rem' : '0')};
`;
class SeatmapTimeSelection extends TourTimeSelectionBase {
	seatmapIframe: any;
	// @ts-expect-error TS(2416): Property 'state' in type 'SeatmapTimeSelection' is... Remove this comment to see the full error message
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
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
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

		onSeatAdded: (seat: any) => {
			const {
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
				pricing,
				// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
				mbName,
			} = this.props;
			const { seatCode, seatSection, description, price, discounted } =
				seat;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_SELECTED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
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

		onSeatRemoved: (seat: any) => {
			const {
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
				pricing,
				// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
				mbName,
			} = this.props;
			const { seatCode, seatSection, description, price, discounted } =
				seat;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_UNSELECTED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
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

		onSeatSelectionChanged: (seatsSelected: any) => {
			this.setState({
				currentSelectedSeats: seatsSelected,
			});
		},

		onSeatSelectionSubmitted: (seatsSelected: any) => {
			(this.props as any).onSeatMapChange({ seatMapInfo: seatsSelected });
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

		onApplyFilterClicked: (numberOfPricesSelected: any) => {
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
			// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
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

		inventoryUpdateCompleted: (inventoryMap: any, currency: any) => {
			this.setState({
				seatmapLoaded: true,
				currentInventoryMap: inventoryMap,
				currentCurrency: currency,
			});
		},

		onZoomLevelChanged: () => {
			const {
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
				pricing,
				// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
				mbName,
			} = this.props;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.ZOOMED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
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
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
				pricing,
				// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
				mbName,
			} = this.props;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.RESET_ZOOM_CLICK,
				[ANALYTICS_PROPERTIES.TGID]: id,
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
			});
		},

		onPriceFilterClick: (filters: any) => {
			const stringifiedPriceFilters = filters.map(String);
			const {
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
				pricing,
				// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
				mbName,
			} = this.props;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_TYPE_CHECKBOX_CLICK,
				[ANALYTICS_PROPERTIES.TGID]: id,
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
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
			// @ts-expect-error TS(2339): Property 'onVariantChange' does not exist on type ... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
								// @ts-expect-error TS(2345): Argument of type 'NodeList' is not assignable to p... Remove this comment to see the full error message
								mutation.removedNodes,
								'webengage-push-down',
							)
						) {
							if (elem) (elem as any).style.top = '5em';
							observerRef.disconnect();
						}
						const addedNodes = mutation.addedNodes;
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								// @ts-expect-error TS(2345): Argument of type 'NodeList' is not assignable to p... Remove this comment to see the full error message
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

	componentDidUpdate(prevProps: any, prevState: any) {
		// @ts-expect-error TS(2339): Property 'selectedSeatsValidationDetails' does not... Remove this comment to see the full error message
		const { selectedSeatsValidationDetails, onSeatMapChange } = this.props;
		const {
			// @ts-expect-error TS(2339): Property 'additionalPopupNodeLoaded' does not exis... Remove this comment to see the full error message
			additionalPopupNodeLoaded,
			// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
			currentSelectedSeats,
			iframeResized,
			// @ts-expect-error TS(2339): Property 'seatmapLoaded' does not exist on type '{... Remove this comment to see the full error message
			seatmapLoaded,
			// @ts-expect-error TS(2339): Property 'toastMessageShown' does not exist on typ... Remove this comment to see the full error message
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
					(
						elem as any
					).style.top = `calc(5em + ${newAdditionalPopUpHeight}px)`;
				}
				additionalPopUpHeight = newAdditionalPopUpHeight;
			}, 25);
		}
	}

	componentWillUnmount() {
		window.removeEventListener('resize', this.onIframeResized);
	}

	onIframeLoaded = (listenerObject: any) => {
		// @ts-expect-error TS(2339): Property 'seatmapLoadStartedTimestamp' does not ex... Remove this comment to see the full error message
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

	removedSeatWithId = (id: any) => {
		// @ts-expect-error TS(2339): Property 'onDeleteSeatFromSelectedSeatsValidationD... Remove this comment to see the full error message
		const { onDeleteSeatFromSelectedSeatsValidationDetails } = this.props;
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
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

	addSeatWithId = (id: any) => {
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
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
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats } = this.state || {};
		const {
			// @ts-expect-error TS(2339): Property 'onFetchSelectedSeatsValidationDetails' d... Remove this comment to see the full error message
			onFetchSelectedSeatsValidationDetails,
			booking,
			// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
			product,
			pricing,
			// @ts-expect-error TS(2339): Property 'onSeatMapChange' does not exist on type ... Remove this comment to see the full error message
			onSeatMapChange,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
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
				// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
				flowType: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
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
							(bookable: any) => bookable.id,
						),
					});
				},
			);
		}
	};

	enableUndoMode = (val: any) => {
		this.setState({
			isUndoMode: val,
		});
	};

	refillSeats = (seatsSelected: any) => {
		if (seatsSelected && seatsSelected.length > 0) {
			seatsSelected.forEach((seat: any) => {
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
			// @ts-expect-error TS(2339): Property 'selectedSeatsValidationDetails' does not... Remove this comment to see the full error message
			selectedSeatsValidationDetails: {
				modifiedInvalidBookableFromSelectedSeats,
			},
			// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
			product,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
			booking,
		} = this.props;
		const { seatmapEmbeddedUrl } = pricing;
		const {
			// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
			currentSelectedSeats: seats,
			// @ts-expect-error TS(2339): Property 'currentCurrency' does not exist on type ... Remove this comment to see the full error message
			currentCurrency: currency,
			// @ts-expect-error TS(2339): Property 'currentInventoryMap' does not exist on t... Remove this comment to see the full error message
			currentInventoryMap: inventoryMap,
			// @ts-expect-error TS(2339): Property 'lastRemovedSeat' does not exist on type ... Remove this comment to see the full error message
			lastRemovedSeat,
			// @ts-expect-error TS(2339): Property 'lastAddedSeat' does not exist on type '{... Remove this comment to see the full error message
			lastAddedSeat,
			// @ts-expect-error TS(2339): Property 'seatmapLoaded' does not exist on type '{... Remove this comment to see the full error message
			seatmapLoaded,
			// @ts-expect-error TS(2339): Property 'toastMessageShown' does not exist on typ... Remove this comment to see the full error message
			toastMessageShown,
			// @ts-expect-error TS(2339): Property 'nextButtonClicked' does not exist on typ... Remove this comment to see the full error message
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
					{/* @ts-expect-error TS(2322): Type 'RefObject<unknown>' is not assignable to typ... Remove this comment to see the full error message */}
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
									// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'number'.
									marginWidth='0'
									// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'number'.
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
							// @ts-expect-error TS(2769): No overload matches this call.
							mbName={mbName}
							booking={booking}
						/>
					) : null}
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any) => {
	const { name } = getDomainConfig(state);
	return { mbName: name };
};

export default connect(
	mapStateToProps,
	null,
)(withCookies(SeatmapTimeSelection));
