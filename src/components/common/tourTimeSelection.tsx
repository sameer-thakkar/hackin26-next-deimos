import React from 'react';
import type { Router } from 'next/router';
import NextRouter from 'next/router';

import { checkIsMicroband, trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { filterSeatMapBySlot } from 'Utils/seatmapUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	LOG_CATEGORIES,
	LOG_LEVELS,
	seatMapListenerType,
} from 'Constants/constants';

type Props = {
	seatSVG?: string;
	pricing?: any;
	booking?: any;
	date?: string;
	filteredTime?: string;
	onTimeChange?: (...args: any[]) => any;
	onSlotChange?: (...args: any[]) => any;
	onVariantChange: (...args: any[]) => any;
	onDeleteSeatFromSelectedSeatsValidationDetails: (...args: any[]) => any;
	onFetchSelectedSeatsValidationDetails: (...args: any[]) => any;
	selectedSeatsValidationDetails: (...args: any[]) => any;
	seatmapLoadStartedTimestamp: (...args: any[]) => any;
	onClearSeatSelectionValidation: (...args: any[]) => any;
	availableSeatsMap?: any;
	cookies?: any;
	product: { id: string; currency: { code: string }; venueId: string };
	mbName?: string;
	onSeatMapChange: (...args: any[]) => any;
	onTourChange?: (...args: any[]) => any;
	router?: Router;
	setSeatmapIframeLoaded?: () => void;
	hasVfs?: boolean;
};

type State = any;

type Seat = {
	id: string;
	currency: string;
	seatNumber: number;
	seatRow: string;
	color: string;
	seatCode: string;
	seatSection: string;
	remaining: string;
	maxAvailable: string;
	description: string;
	price: string;
	originalPrice: string;
	discounted: string;
	isSeatSelectionPanelOpen: boolean;
	isSeatSelectionPanelClosing: boolean;
	seatmapLoaded: false;
};

type Message = {
	data: string;
	origin: string;
};

class TourTimeSelection extends React.Component<Props, State> {
	seatmapIframe: any;
	undoTimeDelay = 4000;

	state = {
		highlightedTourId: 0,
		clickedTourId: 0,
		seatmapData: [],
		seatmapLoadStartedTimestamp: 0,
		lastAddedSeat: null,
		allSelectedSeats: new Set(),
		currentSelectedSeats: [],
		showUndo: false,
		savedSeats: [],
		undoTimeoutRef: null,
		isSeatSelectionPanelOpen: false,
		isSeatSelectionPanelClosing: false,
		seatmapLoaded: false,
		hasPromotionBanner: false,
		seatView: null,
	};

	onSeatViewClicked = (seat: Seat) => {
		trackEvent({
			eventName: 'Select Page Drawer Open',
			drawerType: 'View from seats',
		});
		this.setState({
			seatView: seat,
		});
	};

	UNSAFE_componentWillReceiveProps(nextProps: any) {
		if (this.props.date !== nextProps.date) {
			this.setState({
				highlightedTourId: 0,
				clickedTourId: 0,
				seatmapData: [],
			});
		}
	}

	sendMessageToIframe = (
		type: seatMapListenerType,
		data: Record<string, any>,
	) => {
		const iframeWindow = this.seatmapIframe.contentWindow;
		if (iframeWindow) {
			iframeWindow.postMessage(
				JSON.stringify({
					type,
					data,
				}),
				'*',
			);
		}
	};

	initializingSeatmapStarted = () => {};

	clearSeats = (triggerUndo = true) => {
		const { onClearSeatSelectionValidation } = this.props;
		onClearSeatSelectionValidation();
		const { onDeleteSeatFromSelectedSeatsValidationDetails } = this.props;
		const { currentSelectedSeats } = this.state || {};
		if (currentSelectedSeats) {
			currentSelectedSeats.forEach((seat: any) => {
				onDeleteSeatFromSelectedSeatsValidationDetails(seat?.id);
				this.sendMessageToIframe(seatMapListenerType.removeSeat, {
					id: seat?.id,
				});
			});
			this.setState({
				currentSelectedSeats: [],
				isSeatCleared: true,
			});
			setTimeout(() => {
				this.setState({ isSeatCleared: false });
			}, 2000);
			if (triggerUndo) {
				const timeoutRef = setTimeout(() => {
					this.setState({
						savedSeats: [],
						showUndo: false,
					});
				}, this.undoTimeDelay);
				this.setState({
					savedSeats: currentSelectedSeats,
					showUndo: true,
					undoTimeoutRef: timeoutRef,
				});
			}
		}
	};

	onEditClicked = () => {
		trackEvent({ eventName: ANALYTICS_EVENTS.EDIT_CLICKED });
		this.clearSeats(false);
	};

	onSeatAdded = (seat: Seat) => {
		const { product, mbName } = this.props;
		const { id } = product;
		const { seatCode, seatSection, description, price, discounted } = seat;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_SELECTED,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
			[ANALYTICS_PROPERTIES.SEAT.NUMBER]: seatCode,
			[ANALYTICS_PROPERTIES.SEAT.SECTION]: seatSection,
			[ANALYTICS_PROPERTIES.SEAT.RESTRICTED]: !!description,
			[ANALYTICS_PROPERTIES.SEAT.RESTRICTION_REASON]: description,
			[ANALYTICS_PROPERTIES.SEAT.PRICE]: price,
			[ANALYTICS_PROPERTIES.SEAT.DISCOUNTED]: discounted,
		});
		this.setState({
			lastAddedSeat: seat,
			allSelectedSeats: new Set(this.state.allSelectedSeats.add(seat.id)),
		});
	};

	onSeatRemoved = (seat: Seat) => {
		const { product, mbName } = this.props;
		const { id } = product;
		const { seatCode, seatSection, description, price, discounted } = seat;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_UNSELECTED,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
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
	};

	onSeatSelectionChanged = (seatsSelected: Seat[]) => {
		this.setState({
			currentSelectedSeats: seatsSelected,
		});
	};

	onSeatSelectionSubmitted = (seatsSelected: Seat[]) => {
		this.props.onSeatMapChange({ seatMapInfo: seatsSelected });
	};

	onZoomLevelChanged = () => {
		const { product, mbName } = this.props;
		const { id } = product;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.ZOOMED,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
		});
	};

	inventoryUpdateStarted = () => {};

	inventoryUpdateCompleted = (inventoryMap: any, currency: any) => {
		this.setState({
			seatmapLoaded: true,
			currentInventoryMap: inventoryMap,
			currentCurrency: currency,
		});
	};

	onPriceListClicked = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.LIST_CLICKED,
		});
	};

	onPriceListOpened = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.PRICE_LIST_OPENED,
		});
	};

	onPriceListClosed = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.PRICE_LIST_CLOSED,
		});
	};

	onPriceFilterClick = (filters: any[]) => {
		const stringifiedPriceFilters = filters.map(String);
		const { product, mbName } = this.props;
		const { id } = product;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_TYPE_CHECKBOX_CLICK,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
			[ANALYTICS_PROPERTIES.SEAT.ARRAY]: stringifiedPriceFilters,
		});
		this.setState({
			currentAppliedFilters: filters,
		});
	};

	onApplyFilterClicked = (numberOfPricesSelected: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.APPLY_FILTER_CLICKED,
			[ANALYTICS_PROPERTIES.SEAT.NUMBER_OF_PRICES]:
				numberOfPricesSelected,
		});
	};

	onClearFilterClicked = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.CLEAR_FILTER_CLICKED,
		});
	};

	onZoomInDoubleClick = () => {};

	onZoomInButtonClick = () => {};

	onZoomOutButtonClick = () => {};

	onSeatsViewExpanded = () => {};

	onZoomResetButtonClick = () => {
		const { product, mbName } = this.props;
		const { id } = product;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.RESET_ZOOM_CLICK,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
		});
	};

	onSvgClick = (tourId: string) => {
		this.setState({
			highlightedTourId: Number(tourId),
			clickedTourId: Number(tourId),
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			seatmapData: this.getCorrespondingSeatMapData(tourId),
		});
	};

	onSvgHover = (tourId: any) => {
		if (
			!(
				this.state.clickedTourId ||
				this.state.highlightedTourId === Number(tourId)
			)
		) {
			this.setState({
				highlightedTourId: Number(tourId),
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
				seatmapData: this.getCorrespondingSeatMapData(tourId),
			});
		}
	};

	getCorrespondingSeatMapData(tourId: any, time: any) {
		const { availableSeatsMap, date } = this.props;
		return filterSeatMapBySlot({
			availableSeatsMap,
			date,
			time,
			tourId,
		});
	}

	onIframeLoaded = (deviceType: string) => {
		const {
			product: { currency },
			date,
			filteredTime: time,
		} = this.props;
		const { seatmapLoadStartedTimestamp } = this.state;
		const language = NextRouter?.router?.query?.lang || 'en';
		if (this.props.filteredTime) {
			// this.sendMessageToIframe(seatMapListenerType.init);
			this.sendMessageToIframe(seatMapListenerType.initPlugin, {
				options: {
					date,
					time,
					currencyCode: currency ? currency?.code : null,
					deviceType,
					language,
				},
			});
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEATMAP_IFRAME_LOADED,
				[ANALYTICS_PROPERTIES.LOAD_TIME]:
					Date.now() - seatmapLoadStartedTimestamp,
			});
		}
		const iframeWindow = this.seatmapIframe.contentWindow;
		this.seatmapIframe.height = iframeWindow.outerHeight;
		this.seatmapIframe.width = iframeWindow.outerWidth;
	};

	processMessage = (message: Message) => {
		const { data: stringifyData, origin } = message;
		if (
			origin.includes('headout') ||
			origin.includes('localhost') ||
			origin.includes('book.')
		) {
			try {
				const parsedData = JSON.parse(stringifyData);
				const { data, type } = parsedData;
				switch (type) {
					// case seatMapListenerType.iframeInitCompleted: {
					// 	this.iframeInitCompleted();
					// 	break;
					// }
					case seatMapListenerType.seatViewClicked: {
						trackEvent({
							eventName: 'View From Seats CTA Clicked',
							Placement: 'Popup',
							properties: {
								row: data.row,
								seat: data.seat,
								section: data.section,
								index: data.index,
							},
						});
						this.onSeatViewClicked(data);
						break;
					}
					case seatMapListenerType.onSeatAdded: {
						const { seat } = data;
						this.onSeatAdded(seat);
						break;
					}
					case seatMapListenerType.onSeatRemoved: {
						const { seat } = data;
						this.onSeatRemoved(seat);
						break;
					}
					case seatMapListenerType.onSeatSelectionChanged: {
						const { seats } = data;
						this.onSeatSelectionChanged(seats);
						break;
					}
					case seatMapListenerType.onSeatSelectionSubmitted: {
						const { seats } = data;
						this.onSeatSelectionSubmitted(seats);
						break;
					}
					case seatMapListenerType.initializingSeatmapStarted: {
						this.initializingSeatmapStarted();
						break;
					}
					// case seatMapListenerType.initializingSeatmapCompleted: {
					// 	this.initializingSeatmapCompleted();
					// 	break;
					// }
					case seatMapListenerType.inventoryUpdateStarted: {
						this.inventoryUpdateStarted();
						break;
					}
					case seatMapListenerType.inventoryUpdateCompleted: {
						const { inventoryMap, currency } = data;
						this.inventoryUpdateCompleted(inventoryMap, currency);
						break;
					}
					case seatMapListenerType.onZoomLevelChanged: {
						this.onZoomLevelChanged();
						break;
					}
					case seatMapListenerType.onZoomInDoubleClick: {
						this.onZoomInDoubleClick();
						break;
					}
					case seatMapListenerType.onZoomInButtonClick: {
						this.onZoomInButtonClick();
						break;
					}
					case seatMapListenerType.onZoomOutButtonClick: {
						this.onZoomOutButtonClick();
						break;
					}
					case seatMapListenerType.onZoomResetButtonClick: {
						this.onZoomResetButtonClick();
						break;
					}
					case seatMapListenerType.onPriceFilterClick: {
						const { filters } = data;
						this.onPriceFilterClick(filters);
						break;
					}
					case seatMapListenerType.onSeatsViewExpanded: {
						this.onSeatsViewExpanded();
						break;
					}
					case seatMapListenerType.priceListClicked: {
						this.onPriceListClicked();
						break;
					}
					case seatMapListenerType.priceListClosed: {
						this.onPriceListClosed();
						break;
					}
					case seatMapListenerType.priceListOpened: {
						this.onPriceListOpened();
						break;
					}
					case seatMapListenerType.clearFilterClicked: {
						this.onClearFilterClicked();
						break;
					}
					case seatMapListenerType.applyFilterClicked: {
						const { numberOfPricesSelected } = data;
						this.onApplyFilterClicked(numberOfPricesSelected);
						break;
					}
					case seatMapListenerType.log: {
						const { data: logData } = data ?? {};
						if (logData?.title) {
							sendCoralogixLog({
								title: logData?.title,
								severity: 'WARNING',
								metaData: logData?.metaData,
							});
						}
						break;
					}
					default:
						break;
				}
			} catch (e) {
				sendCoralogixLog({
					title: 'parsing message from iframe failed',
					severity: LOG_LEVELS.WARNING as any,
					metaData: e,
					methodName: 'TourTimeSelection',
					category: LOG_CATEGORIES.CLIENT_EXCEPTION,
				});
			}
		}
	};
}

export default TourTimeSelection;
