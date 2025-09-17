import React from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import SeatmapErrorMessage from 'Components/common/seatmapSelectPage/seatErrorMessage';
import { SeatView } from 'Components/common/seatmapSelectPage/seatView';
import UndoSeatDeletion from 'Components/common/seatmapSelectPage/undoSeatDeletion';
import { VfsBanner } from 'Components/desktop/seatmapTour/banner';

import {
	checkIsMicroband,
	trackBookingFlowCTAClick,
	trackEvent,
} from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getAvailableTourId } from 'Utils/seatmapUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME,
	SEATMAP_RESIZE_THRESHOLD,
	seatMapListenerType,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';

import TourTimeSelectionBase from '../common/tourTimeSelection';

const SeatmapSeatsColumn = dynamic(
	() =>
		import(
			/* webpackChunkName: "SeatmapSeatsColumn" */
			'./SeatmapSelectionDetails'
		),
);

const SelectionPageWrapper = styled.div<{
	hasPromotionBanner?: boolean;
}>`
	display: flex;
	flex-direction: column;
	position: relative;
	height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner ? 'calc(100vh - 7.625rem)' : 'calc(100vh - 5rem)'};
	height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner
			? 'calc(var(--1dvh, 1vh) * 100 - 7.625rem)'
			: 'calc(var(--1dvh, 1vh) * 100 - 5rem)'};
	height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner ? 'calc(100dvh - 7.625rem)' : 'calc(100dvh - 5rem)'};
`;

const SeatmapWrapper = styled.div<{
	seatsSelected?: boolean;
}>`
	transition: all ${SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME}ms ease-out;
	height: ${({ seatsSelected }) =>
		seatsSelected ? 'calc(100% - 4.25rem)' : '100%'};
	iframe {
		height: 100%;
		width: 100%;
	}
`;

class SeatmapTimeSelection extends TourTimeSelectionBase {
	deviceType = 'MOBILE';

	seatmapIframe: any;
	// @ts-expect-error TS(2416): Property 'state' in type 'SeatmapTimeSelection' is... Remove this comment to see the full error message
	state = {
		isUndoMode: false,
		iframeResized: false,
		hasPromotionBanner: false,
		seatmapLoaded: false,
	};

	refreshTime = Date.now();

	componentDidMount() {
		window.addEventListener('message', message =>
			this.processMessage(message),
		);
		const {
			onSlotChange,
			onVariantChange,
			filteredTime,
			date,
			pricing,
			booking: { id },
		} = this.props;
		const { tourMap } = pricing;
		window.addEventListener('resize', this.onIframeResized);
		if (window && window?.localStorage?.getItem('@UrgencyBanner'))
			this.setState({ hasPromotionBanner: true });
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
			onVariantChange,
			pricing: { tourMap },
			booking: { id, selectedTourId },
		} = this.props;
		if (nextProps.date && nextProps.filteredTime) {
			if (
				filteredTime !== nextProps.filteredTime ||
				date !== nextProps.date
			) {
				const tourId = getAvailableTourId(
					{ time: nextProps.filteredTime, date: nextProps.date },
					nextProps.pricing,
				);
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;
				if (selectedTourId) return;
				this.setState(() => ({
					seatmapLoadStartedTimestamp: Date.now(),
				}));
				onSlotChange?.({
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

	componentDidUpdate(prevProps: any, prevState: any) {
		const {
			selectedSeatsValidationDetails,
			onSeatMapChange,
			booking,
			onClearSeatSelectionValidation,
			date,
			filteredTime,
			onVariantChange,
			pricing,
		} = this.props;
		const { id, selectedTourId } = booking;
		const {
			// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
			currentSelectedSeats,
			iframeResized,
			seatmapLoaded,
			// @ts-expect-error TS(2339): Property 'toastMessageShown' does not exist on typ... Remove this comment to see the full error message
			toastMessageShown,
		} = this.state;
		// @ts-expect-error TS(2339): Property 'isFetching' does not exist on typ... Remove this comment to see the full error message
		const { isFetching, isSelectedSeatsValid } =
			selectedSeatsValidationDetails;
		const { tourMap } = pricing;
		const tourId = getAvailableTourId(
			{ time: filteredTime, date },
			pricing,
		);
		const tour = tourMap?.[String(tourId)]?.[0];
		const variantId = tour?.variantId;
		if (
			iframeResized &&
			seatmapLoaded &&
			this.seatmapIframe.contentWindow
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
			prevState.currentSelectedSeats?.length > 0 &&
			currentSelectedSeats.length === 0
		)
			onClearSeatSelectionValidation();
		if (
			prevProps?.booking?.selectedDate !== booking?.selectedDate ||
			prevProps?.booking?.selectedTime !== booking?.selectedTime
		) {
			this.setState({ seatmapLoaded: false });
			this.clearSeats(false);
		}
		if (
			selectedSeatsValidationDetails !==
				prevProps.selectedSeatsValidationDetails &&
			currentSelectedSeats &&
			currentSelectedSeats.length !== 0
		) {
			if (
				!isFetching &&
				isSelectedSeatsValid !== null &&
				!isSelectedSeatsValid &&
				!toastMessageShown
			) {
				// @ts-expect-error TS(2339): Property 'invalidBookableFromSelectedSeats' does not exist on typ... Remove this comment to see the full error message
				const { invalidBookableFromSelectedSeats, minSeats, maxSeats } =
					selectedSeatsValidationDetails;
				const errorSeat = Object.keys(
					invalidBookableFromSelectedSeats ?? {},
				)[0];
				const { unvalidityReason } =
					invalidBookableFromSelectedSeats?.[errorSeat] ?? {};
				const errorMessageTemplate =
					// @ts-ignore-next-line. To be fixed by the code owner
					strings.SEATMAP_SEATS_SELECTION[
						unvalidityReason ?? 'ERROR_MESSAGE'
					];
				const errorMessage =
					unvalidityReason == 'INVALID_QUANTITY_SELECTED'
						? strings.formatString(
								errorMessageTemplate,
								minSeats,
								maxSeats,
						  )
						: errorMessageTemplate;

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
					},
				);
			}

			if (!isFetching && isSelectedSeatsValid) {
				onSeatMapChange({
					seatMapInfo: currentSelectedSeats,
				});
				onClearSeatSelectionValidation?.();
			}
		}
		if (
			date &&
			filteredTime !== prevProps.filteredTime &&
			!selectedTourId
		) {
			onVariantChange({ id, variantId, defaultSelection: true }, false);
		}
	}

	componentWillUnmount() {
		window.removeEventListener('resize', this.onIframeResized);
	}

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
		const { onDeleteSeatFromSelectedSeatsValidationDetails } = this.props;
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats } = this.state || {};
		if (currentSelectedSeats) {
			onDeleteSeatFromSelectedSeatsValidationDetails(id);
			this.sendMessageToIframe(seatMapListenerType.removeSeat, { id });
		}
	};

	addSeatWithId = (id: any) => {
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats } = this.state || {};
		if (currentSelectedSeats) {
			this.sendMessageToIframe(seatMapListenerType.addSeat, { id });
		}
	};

	submittingSeatsUsingColumn = () => {
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats } = this.state || {};
		const {
			onFetchSelectedSeatsValidationDetails,
			booking,
			product,
			pricing,
			mbName,
			date,
			filteredTime,
		} = this.props;
		const { id, selectedTime, selectedDate, selectedTourId } = booking;
		const { venueId } = product;
		const { tourMap } = pricing;
		const tourId = getAvailableTourId(
			{ time: filteredTime, date },
			pricing,
		);
		const tour = tourMap?.[String(tourId)]?.[0];
		const defaultTourId = tour?.variantId;
		if (
			this.seatmapIframe &&
			this.seatmapIframe.contentWindow &&
			currentSelectedSeats &&
			currentSelectedSeats.length > 0
		) {
			trackBookingFlowCTAClick({
				label: EN.NEXT,
				tgid: product.id,
				flowType: getAnalyticsFlowType(product),
				[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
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
						tourId: selectedTourId ? selectedTourId : defaultTourId,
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

	undoSeatClear = () => {
		// @ts-expect-error this state is in extended classes state
		const { savedSeats } = this.state;
		const {
			product: { id },
		} = this.props;
		savedSeats?.forEach((seat: any) => {
			const { seatCode, seatSection, description, price, discounted } =
				seat;
			trackEvent({
				eventName: ANALYTICS_EVENTS.UNDO_DELETION_CLICKED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]:
					ANALYTICS_FLOW_TYPE.HIFI_SEATMAP,
				[ANALYTICS_PROPERTIES.SEAT.NUMBER]: seatCode,
				[ANALYTICS_PROPERTIES.SEAT.SECTION]: seatSection,
				[ANALYTICS_PROPERTIES.SEAT.RESTRICTED]: !!description,
				[ANALYTICS_PROPERTIES.SEAT.RESTRICTION_REASON]: description,
				[ANALYTICS_PROPERTIES.SEAT.PRICE]: price,
				[ANALYTICS_PROPERTIES.SEAT.DISCOUNTED]: discounted,
			});
			this.addSeatWithId?.(seat.id);
		});
		// @ts-expect-error this state is in extended classes state
		if (this.state.undoTimeoutRef) clearTimeout(this.state.undoTimeoutRef);
		this.setState({
			isSeatCleared: false,
			showUndo: false,
			savedSeats: [],
			undoTimeoutRef: null,
		});
	};

	render() {
		const {
			pricing,
			date,
			filteredTime,
			selectedSeatsValidationDetails: {
				// @ts-expect-error TS(2339): Property 'modifiedInvalidBookableFromSelectedSeats' does not... Remove this comment to see the full error message
				modifiedInvalidBookableFromSelectedSeats,
			},
			product,
			mbName,
			setSeatmapIframeLoaded,
			hasVfs,
		} = this.props;
		const {
			seatmapEmbeddedUrlV2,
			seatmapEmbeddedUrl: seatmapEmbeddedUrlV1,
		} = pricing;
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
			seatmapLoaded,
			// @ts-expect-error TS(2339): Property 'toastMessageShown' does not exist on typ... Remove this comment to see the full error message
			seatView,
			// @ts-expect-error TS(2339): Property 'toastMessageShown' does not exist on typ... Remove this comment to see the full error message
			toastMessageShown,
			// @ts-expect-error TS(2339): Property 'nextButtonClicked' does not exist on typ... Remove this comment to see the full error message
			nextButtonClicked,
			isUndoMode,
			hasPromotionBanner,
			// @ts-expect-error TS(2339): Property 'nextButtonClicked' does not exist on typ... Remove this comment to see the full error message
			isSeatCleared,
		} = this.state;
		const errorSeat = Object.keys(
			modifiedInvalidBookableFromSelectedSeats ?? {},
		)?.[0];
		const { unvalidityReason } =
			modifiedInvalidBookableFromSelectedSeats?.[errorSeat] ?? {};

		return (
			<>
				<Conditional if={seatView && hasVfs}>
					<SeatView
						open={!!seatView}
						setOpen={() => this.setState({ seatView: null })}
						seatViewDetails={seatView}
						totalSeats={[seatView, ...(seats || [])]?.length}
						selectedSeats={[seatView, ...(seats || [])]}
					/>
				</Conditional>

				<SelectionPageWrapper hasPromotionBanner={hasPromotionBanner}>
					{!seatmapLoaded ? <BrandLoader isLoading /> : null}

					<Conditional if={hasVfs}>
						<VfsBanner hasSeatmapIframeLoadedOnce={seatmapLoaded} />
					</Conditional>

					<SeatmapWrapper seatsSelected={seats?.length > 0}>
						{/* have date & filtered-time as a key to force re-render on change of date or time */}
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
							src={seatmapEmbeddedUrlV2 || seatmapEmbeddedUrlV1}
							// @ts-expect-error
							ref={node => (this.seatmapIframe = node)}
							onLoad={() => {
								this.onIframeLoaded(this.deviceType);
								this.sendMessageToIframe(
									seatMapListenerType.toggleVfsMode,
									{
										hasVfs,
									},
								);
								setSeatmapIframeLoaded?.();
							}}
							onError={e => {
								sendCoralogixLog({
									title: 'Seatmap Iframe load error',
									severity: 'WARNING',
									metaData: {
										error: e,
										seatmapurl:
											seatmapEmbeddedUrlV2 ||
											seatmapEmbeddedUrlV1,
									},
								});
							}}
						/>
					</SeatmapWrapper>
					{/* @ts-expect-error this state is in extended classes state */}
					<Conditional if={this.state.showUndo}>
						<UndoSeatDeletion
							isOnSeatmap
							onClick={this.undoSeatClear}
						/>
					</Conditional>
					{/* @ts-expect-error this state is in extended classes state */}
					<Conditional if={!this.state.showUndo && unvalidityReason}>
						<SeatmapErrorMessage isOnSeatmap />
					</Conditional>
					{!isSeatCleared && seatmapLoaded && seats?.length !== 0 && (
						<SeatmapSeatsColumn
							clearSelectedSeats={this.clearSeats}
							selectedSeats={isSeatCleared ? [] : seats || []}
							inventoryMap={inventoryMap}
							currency={currency}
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
						/>
					)}
				</SelectionPageWrapper>
			</>
		);
	}
}

export default SeatmapTimeSelection;
