import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import { trackBookingFlowCTAClick, trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { log } from 'Utils/logUtils';
import { getAvailableTourId } from 'Utils/seatmapUtils';
import { getDomainConfig } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { SEATMAP_RESIZE_THRESHOLD } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import { notify } from '../common/notify';
import PageLoader from '../common/pageLoader';
import TourTimeSelectionBase from '../common/tourTimeSelection';

import SeatmapSeatsColumn from './seatmapSeatsColumn';

const SeatmapTimesWrapper = styled.div`
	.seatmap-wrapper {
		float: left;
		left: 0;
		flex: 4 !important;
		transition: all 0.2s ease-in-out;
		width: 100%;
		height: 92.5vh;
		position: relative;

		iframe {
			width: 100%;
			height: 100%;
			border: none;
			position: absolute;

			body {
				margin: 0;
			}
		}
	}

	.seats-column-wrapper {
		display: flex;
		flex-direction: column;
		flex: 1 !important;
		overflow: hidden;
		position: relative;

		.seats-text-wrapper {
			border-bottom: 1px solid ${colors.GREY.EB};
			padding: 3em 0 1em 1.9em;

			span {
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 1.8em;
				font-weight: 500;
				color: ${colors.CHARCOAL};
			}
		}

		.seats-wrapper {
			padding: 1em 0;
			height: 100%;
			overflow-y: auto;
		}

		float: right;
		right: 0;
		width: 30em;
		text-align: center;

		&.has-seats {
			.no-seats-wrapper {
				overflow: hidden;
			}

			.seats-wrapper {
				height: calc(100% - 14.4rem);
			}
		}

		.no-seats-wrapper {
			transition: all 0.2s ease-out;
			padding: 1.6rem 2em 1rem;
		}

		.seats-wrapper {
			padding: 1.2rem 0;
			height: calc(100% - 14.4rem);
			overflow-y: auto;
			transition: all 0.2s ease-out;
		}
	}
`;

class SeatmapTimeSelection extends TourTimeSelectionBase {
	seatmapListener = {
		iframeInitCompleted: () => {
			const {
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { currency },
				date,
				filteredTime,
			} = this.props;
			const iframeWindow = (this as any).seatmapIframe.contentWindow;
			(this as any).seatmapIframe.height = iframeWindow.outerHeight;
			(this as any).seatmapIframe.width = iframeWindow.outerWidth;

			if (filteredTime && iframeWindow) {
				iframeWindow.initPlugin({
					date,
					time: filteredTime,
					currencyCode: currency ? currency?.code : null,
					deviceType: 'DESKTOP',
				});

				this.setState({
					doesAcceptInputFromListener:
						iframeWindow.doesAcceptInputFromListener,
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

		initializingSeatmapStarted: () => {},

		initializingSeatmapCompleted: () => {
			const {
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { currency },
				date,
				filteredTime,
			} = this.props;
			const iframeWindow = (this as any).seatmapIframe.contentWindow;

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
	}

	UNSAFE_componentWillReceiveProps(nextProps: any) {
		const {
			filteredTime,
			date,
			onSlotChange,
			// @ts-expect-error TS(2339): Property 'onVariantChange' does not exist on type ... Remove this comment to see the full error message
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
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;
				this.setState(() => ({
					seatmapLoadStartedTimestamp: Date.now(),
				}));
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onSlotChange({
					time: nextProps.filteredTime,
					tourId,
				});
				onVariantChange(
					{ id, variantId, defaultSelection: true },
					false,
				);
			}
		}
	}

	componentDidUpdate(prevProps: any) {
		// @ts-expect-error TS(2339): Property 'selectedSeatsValidationDetails' does not... Remove this comment to see the full error message
		const { selectedSeatsValidationDetails, onSeatMapChange } = this.props;
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats, toastMessageShown } = this.state || {};
		const { isFetching, isSelectedSeatsValid } =
			selectedSeatsValidationDetails;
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
				this.setState(
					{
						toastMessageShown: true,
						nextButtonClicked: false,
					},
					() => {
						const errorMessage =
							strings.SEATMAP_SEATS_SELECTION[
								unvalidityReason ?? 'ERROR_MESSAGE'
							];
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
	}

	componentWillUnmount() {
		window.removeEventListener('resize', this.onIframeResized);
	}

	onIframeLoaded = (listenerObject: any) => {
		const iframeWindow = (this as any).seatmapIframe.contentWindow;
		const { seatmapLoadStartedTimestamp } = this.state;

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
		log('iframe resized');
		const iframeWindow = (this as any).seatmapIframe.contentWindow;
		const newHeight = iframeWindow.outerHeight;
		const newWidth = iframeWindow.outerWidth;
		if (
			Math.abs(newHeight - (this as any).seatmapIframe.height) >
				SEATMAP_RESIZE_THRESHOLD ||
			Math.abs(newWidth - (this as any).seatmapIframe.width) >
				SEATMAP_RESIZE_THRESHOLD
		) {
			this.refreshTime = Date.now();
			this.forceUpdate();
		}
	};

	removedSeatWithId = (id: any) => {
		// @ts-expect-error TS(2339): Property 'onDeleteSeatFromSelectedSeatsValidationD... Remove this comment to see the full error message
		const { onDeleteSeatFromSelectedSeatsValidationDetails } = this.props;
		notify.show(strings.VPSM_SEAT_REMOVED, 'success', 2000);
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats } = this.state || {};
		if (
			(this as any).seatmapIframe &&
			(this as any).seatmapIframe.contentWindow &&
			currentSelectedSeats
		) {
			onDeleteSeatFromSelectedSeatsValidationDetails(id);
			(this as any).seatmapIframe.contentWindow.removeSeat(id);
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
			// @ts-expect-error TS(2339): Property 'onSeatMapChange' does not exist on type ... Remove this comment to see the full error message
			onSeatMapChange,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
			pricing,
		} = this.props;
		const { id, selectedTime, selectedDate, selectedTourId } = booking;
		const { venueId } = product;
		if (
			(this as any).seatmapIframe &&
			(this as any).seatmapIframe.contentWindow &&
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

	render() {
		const {
			pricing,
			date,
			filteredTime,
			// @ts-expect-error TS(2339): Property 'selectedSeatsValidationDetails' does not... Remove this comment to see the full error message
			selectedSeatsValidationDetails: {
				modifiedInvalidBookableFromSelectedSeats,
			},
			booking: { id },
		} = this.props;
		const { seatmapEmbeddedUrl } = pricing;
		const {
			// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
			currentSelectedSeats: seats,
			// @ts-expect-error TS(2339): Property 'currentCurrency' does not exist on type ... Remove this comment to see the full error message
			currentCurrency: currency,
			// @ts-expect-error TS(2339): Property 'currentInventoryMap' does not exist on t... Remove this comment to see the full error message
			currentInventoryMap: inventoryMap,
			// @ts-expect-error TS(2339): Property 'seatmapLoaded' does not exist on type '{... Remove this comment to see the full error message
			seatmapLoaded,
			// @ts-expect-error TS(2339): Property 'nextButtonClicked' does not exist on typ... Remove this comment to see the full error message
			nextButtonClicked,
		} = this.state;
		return (
			<div className={'seatmap-time-selection-wrapper has-seats-column'}>
				{!seatmapLoaded ? <PageLoader /> : null}
				<SeatmapTimesWrapper className='seatmap-times-wrapper'>
					{filteredTime ? (
						/* have date & filtered-time as a key to force re-render on change of date or time */
						<div className='seatmap-wrapper'>
							<iframe
								title='Seat Selection'
								// @ts-expect-error
								marginWidth='0'
								// @ts-expect-error
								marginHeight='0'
								frameBorder='0'
								key={`${date}-${filteredTime}-${this.refreshTime}`}
								src={seatmapEmbeddedUrl}
								ref={node =>
									((this as any).seatmapIframe = node)
								}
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
							tgid={id}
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
				</SeatmapTimesWrapper>
			</div>
		);
	}
}

const mapStateToProps = (state: any) => {
	const { name } = getDomainConfig(state);
	return { mbName: name };
};

export default connect(mapStateToProps)(withCookies(SeatmapTimeSelection));
