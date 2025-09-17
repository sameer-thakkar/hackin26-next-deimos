import React from 'react';

import { css } from '@headout/pixie/css';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { SeatView } from 'Components/common/seatmapSelectPage/seatView';
import SeatMapSelectionPanel from 'Components/desktop/seatmapDateTimeSelectionPanel';
import SeatmapSeatSelectionPanel from 'Components/desktop/seatmapSeatSelectionPanel';

import {
	checkIsMicroband,
	trackBookingFlowCTAClick,
	trackEvent,
} from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { log } from 'Utils/logUtils';
import { getAvailableTourId } from 'Utils/seatmapUtils';
import { hideZendeskChatWidget } from 'Utils/zenchatUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	SEATMAP_RESIZE_THRESHOLD,
	seatMapListenerType,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';

import TourTimeSelectionBase from '../common/tourTimeSelection';

const seatmapIframeLoaderStyles = css.raw({
	height: '100%!',
	width: '100%',
	position: 'relative',
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	backgroundColor: 'core.grey.200',
	zIndex: 998, // smaller than the calendar modal
});

class SeatmapTimeSelection extends TourTimeSelectionBase {
	deviceType = 'DESKTOP';
	seatmapIframe: HTMLIFrameElement | null = null;
	refreshTime = Date.now();

	componentDidMount() {
		hideZendeskChatWidget();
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
			onSlotChange?.({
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
			onClearSeatSelectionValidation,
		} = this.props;
		const {
			currentSelectedSeats,
			// @ts-expect-error TS(2339): Property 'toastMessageShown' does not exist on ... Remove this comment to see the full error message
			toastMessageShown,
			isSeatSelectionPanelOpen,
			seatmapLoaded,
			isSeatSelectionPanelClosing,
		} = this.state || {};
		// @ts-expect-error TS(2339)
		const { isFetching, isSelectedSeatsValid, minSeats, maxSeats } =
			selectedSeatsValidationDetails;

		if (
			isSeatSelectionPanelOpen &&
			!isSeatSelectionPanelClosing &&
			(!currentSelectedSeats || currentSelectedSeats?.length === 0)
		) {
			this.setState({ isSeatSelectionPanelClosing: true });
			setTimeout(() => {
				this.setState({
					isSeatSelectionPanelOpen: false,
					isSeatSelectionPanelClosing: false,
				});
			}, 150);
		}
		if (
			!isSeatSelectionPanelOpen &&
			seatmapLoaded &&
			currentSelectedSeats &&
			currentSelectedSeats?.length
		)
			this.setState({ isSeatSelectionPanelOpen: true });
		if (
			prevState.currentSelectedSeats?.length > 0 &&
			currentSelectedSeats.length === 0
		)
			onClearSeatSelectionValidation();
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
				// @ts-expect-error TS(2339)
				const { invalidBookableFromSelectedSeats } =
					selectedSeatsValidationDetails;
				const errorSeat = Object.keys(
					invalidBookableFromSelectedSeats ?? {},
				)[0];
				const { unvalidityReason } =
					invalidBookableFromSelectedSeats?.[errorSeat] ?? {};
				this.setState(
					{
						toastMessageShown: true,
						nextButtonClicked: false,
					},
					() => {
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
				onClearSeatSelectionValidation();
			}
		}
	}

	componentWillUnmount() {
		window.removeEventListener('resize', this.onIframeResized);
	}

	onIframeResized = () => {
		log('iframe resized');
		const iframeWindow = this.seatmapIframe?.contentWindow;
		const newHeight = iframeWindow?.outerHeight ?? 0;
		const newWidth = iframeWindow?.outerWidth ?? 0;
		const seatmapHeight = parseFloat(this.seatmapIframe?.height ?? '0');
		const seatmapWidth = parseFloat(this.seatmapIframe?.width ?? '0');
		if (
			Math.abs(newHeight - seatmapHeight) > SEATMAP_RESIZE_THRESHOLD ||
			Math.abs(newWidth - seatmapWidth) > SEATMAP_RESIZE_THRESHOLD
		) {
			this.refreshTime = Date.now();
			this.forceUpdate();
		}
	};

	addSeatWithId = (id: any) => {
		const { currentSelectedSeats } = this.state || {};
		if (currentSelectedSeats) {
			this.sendMessageToIframe(seatMapListenerType.addSeat, { id });
		}
	};

	removedSeatWithId = (id: any) => {
		const { onDeleteSeatFromSelectedSeatsValidationDetails } = this.props;
		const { currentSelectedSeats } = this.state || {};
		if (currentSelectedSeats) {
			onDeleteSeatFromSelectedSeatsValidationDetails(id);
			this.sendMessageToIframe(seatMapListenerType.removeSeat, { id });
		}
	};

	undoSeatClear = () => {
		const {
			product: { id },
		} = this.props;
		const { savedSeats, undoTimeoutRef } = this.state;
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

		if (undoTimeoutRef) clearTimeout(undoTimeoutRef);
		this.setState({
			showUndo: false,
			savedSeats: [],
			undoTimeoutRef: null,
		});
	};

	onClear = () => {
		const { onClearSeatSelectionValidation } = this.props;
		const { currentSelectedSeats: seats } = this.state;
		onClearSeatSelectionValidation();
		const timeoutRef = setTimeout(() => {
			this.setState({
				savedSeats: [],
				showUndo: false,
			});
		}, 4000);
		this.setState({
			savedSeats: seats,
			showUndo: true,
			undoTimeoutRef: timeoutRef,
		});
		this.clearSeats(false);
	};

	submittingSeatsUsingColumn = () => {
		const { currentSelectedSeats } = this.state || {};
		const {
			onFetchSelectedSeatsValidationDetails,
			booking,
			product,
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
				flowType: getAnalyticsFlowType(product),
				[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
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
			selectedSeatsValidationDetails: {
				// @ts-expect-error TS(2339): Property 'modifiedInvalidBookableFromSelectedSeats' does not... Remove this comment to see the full error message
				modifiedInvalidBookableFromSelectedSeats,
			},
			booking: { id },
			setSeatmapIframeLoaded,
			hasVfs,
		} = this.props;

		const { seatView } = this.state;

		const {
			seatmapEmbeddedUrl: seatmapEmbeddedUrlV1,
			seatmapEmbeddedUrlV2,
		} = pricing;

		const {
			currentSelectedSeats: seats,
			// @ts-expect-error TS(2339): Property 'currentCurrency' does not exist on type ... Remove this comment to see the full error message
			currentCurrency: currency,
			seatmapLoaded,
			// @ts-expect-error TS(2339): Property 'nextButtonClicked' does not exist on typ... Remove this comment to see the full error message
			nextButtonClicked,
			showUndo,
			isSeatSelectionPanelOpen,
			isSeatSelectionPanelClosing,
			hasPromotionBanner,
		} = this.state;

		return (
			<>
				<Conditional if={seatView && hasVfs}>
					<SeatView
						open={!!seatView}
						setOpen={() => this.setState({ seatView: null })}
						seatViewDetails={seatView}
						totalSeats={
							seatView
								? [seatView, ...(seats || [])]?.length
								: (seats || [])?.length
						}
						selectedSeats={
							seatView
								? [seatView, ...(seats || [])]
								: seats || []
						}
					/>
				</Conditional>

				<div className='seatmap-iframe'>
					<Conditional
						if={!seatmapLoaded || !filteredTime || !currency}
					>
						<BrandLoader
							isLoading
							className={seatmapIframeLoaderStyles}
						/>
					</Conditional>
					<Conditional if={filteredTime}>
						{/* have date & filtered-time as a key to force re-render
						on change of date or time */}
						<iframe
							title='Seat Selection'
							// @ts-expect-error
							marginWidth='0'
							// @ts-expect-error
							marginHeight='0'
							frameBorder='0'
							key={`${date}-${filteredTime}-${this.refreshTime}`}
							src={seatmapEmbeddedUrlV2 || seatmapEmbeddedUrlV1}
							ref={node => (this.seatmapIframe = node) as any}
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
					</Conditional>
				</div>
				<SeatMapSelectionPanel
					id={id}
					showUndo={showUndo}
					undoSeatClear={this.undoSeatClear}
					hasPromotionBanner={hasPromotionBanner}
					currency={currency}
				/>
				<Conditional if={isSeatSelectionPanelOpen}>
					<SeatmapSeatSelectionPanel
						hasPromotionBanner={hasPromotionBanner}
						isClosing={isSeatSelectionPanelClosing}
						tgid={id}
						selectedSeats={seats}
						clearSelectedSeats={this.onClear}
						currency={currency}
						invalidBookableFromSelectedSeats={
							modifiedInvalidBookableFromSelectedSeats
						}
						onEdit={this.onEditClicked}
						seatRemoved={this.removedSeatWithId}
						onSeatAdd={(id: string) => {
							this.addSeatWithId(id);
						}}
						onNextClick={this.submittingSeatsUsingColumn}
						nextButtonClicked={nextButtonClicked}
					/>
				</Conditional>
			</>
		);
	}
}

export default SeatmapTimeSelection;
