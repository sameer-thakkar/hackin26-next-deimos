/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
import {
	addSeatHover,
	changeSeatmapLanguage,
	getIframeStyles,
	hideSeatHover,
} from 'Utils/entradasIframe';
import { waitForElement } from 'Utils/eventUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

import { fetchReserveSessionKey } from 'Thunks/reserve';
import { setBookingPeople, setBookingSeatMap } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';

export const useExternalIframe = (
	id: string,
	isMobile: boolean,
	externalSeatmapHtml: string,
	iframeLoadingStartTime: number,
	iframeLoaded: boolean,
	setIframeLoaded: any,
) => {
	const [selection, setSelection] = useState([]);
	const [completeProgressBar, setCompleteProgressBar] = useState(false);
	const [reservationLoading, setReservationLoading] = useState(false);
	const [partialSelection, setPartialSelection] = useState([]);

	const iframeRef = useRef<HTMLIFrameElement>(null);
	const dispatch = useDispatch();
	const router = useRouter();

	const { selectedDate, selectedTime, selectedVariantId, selectedTourId } =
		useSelector(state => getBooking(state, id));

	const pricing = useSelector(state => getPricing(state, id));
	const product = useSelector(state => getProduct(state, id));

	const handlePostReservation = useCallback(() => {
		dispatch(setBookingSeatMap({ id, seatMapInfo: selection, pricing }));
		dispatch(
			setBookingPeople({
				id,
				pricing,
				people: {
					selectionMap: {
						GENERAL: selection?.length ?? 1,
					},
					groupSize: 0,
				},
			}),
		);
		bookingFlowPush({
			id,
			lang: router?.query?.lang ?? 'en',
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
			date: selectedDate,
			time: selectedTime,
		});
	}, [dispatch, id, pricing, selectedDate, selectedTime, selection]);

	useEffect(() => {
		if (externalSeatmapHtml && iframeRef.current) {
			renderInIframe(externalSeatmapHtml);
		}
	}, [externalSeatmapHtml, iframeRef]);

	const onSeatmapSubmit = (seats: any) => {
		if (seats.length) {
			setReservationLoading(true);
			(
				dispatch(
					fetchReserveSessionKey({
						id,
						selectedDate,
						selectedTime,
						selectedPax: 1,
						selectedVariantId,
						selectedTourId,
						params: {
							selectedSeats: seats,
						},
						isExternalSeatmap: isExternalSeatmapProduct(product),
						handleExternalSeatmap: handlePostReservation,
					}),
				) as any
			).then(() => {
				setCompleteProgressBar(true);
				setReservationLoading(false);
			});
		}
	};

	useEffect(() => {
		if (selection.length) {
			onSeatmapSubmit(selection);
		}
	}, [selection]);

	useEffect(() => {
		if (iframeLoaded) {
			trackEvent({
				eventName: 'Seatmap Iframe Loaded',
				[ANALYTICS_PROPERTIES.LOAD_TIME]:
					performance.now() - iframeLoadingStartTime,
			});
		}
	}, [iframeLoaded]);

	const tooltipContainerHtml = `<div id="seat-hover-container" class="tooltipster-base tooltipster-sidetip tooltipster-eve tooltipster-right tooltipster-fade tooltipster-show" style="pointer-events: auto; z-index: 8; background-color: rgb(255, 255, 255); animation-duration: 350ms; transition-duration: 350ms; display: none; position: absolute; top: 217.889px; left: 483.365px;"></div>`;

	const renderInIframe = useCallback(
		(htmlString: string): void => {
			const content = `${htmlString}${tooltipContainerHtml}<style>${getIframeStyles(
				isMobile,
			)}</style>`;

			const iframe = iframeRef.current as HTMLIFrameElement;

			const iframeDoc =
				iframe.contentDocument || iframe?.contentWindow?.document;

			iframeDoc?.open();
			iframeDoc?.write(content);
			iframeDoc?.close();

			iframe.onload = () => {
				configureIframe(iframe);
			};
		},
		[isMobile, iframeRef],
	);

	const getSeatDifference = (prev: any[], current: any[]) => {
		const newSeats = current.filter(
			(seat: any) =>
				!prev.some((prevSeat: any) => prevSeat.seatId === seat.seatId),
		);
		const removedSeats = prev.filter(
			(prevSeat: any) =>
				!current.some((seat: any) => prevSeat.seatId === seat.seatId),
		);
		return { newSeats, removedSeats };
	};

	const handleSeatSelection = (event: any, prev: any[]) => {
		const { newSeats, removedSeats } = getSeatDifference(
			prev,
			event.detail.selection,
		);

		newSeats.forEach(
			({ seat, row, ticketType: { Text, PriceID }, area }: any) => {
				trackEvent({
					eventName: 'Seatmap Select Seat Selected',
					'Seat Number': `${row}-${seat}`,
					'Pax Type': Text,
					'Seat Section': area,
					'Price ID': PriceID,
					[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: id,
				});
			},
		);

		removedSeats.forEach(
			({ seat, row, ticketType: { Text, PriceID }, area }: any) => {
				trackEvent({
					eventName: 'Seatmap Select Seat Unselected',
					'Seat Number': `${row}-${seat}`,
					'Pax Type': Text,
					'Seat Section': area,
					'Price ID': PriceID,
					[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: id,
				});
			},
		);

		return event.detail.selection;
	};

	const configureIframe = useCallback(
		(iframe: HTMLIFrameElement): void => {
			const iframeDocument = iframe.contentDocument as Document;
			const iframeWindow = iframe.contentWindow as Window;
			const lang = (router?.query?.lang || 'en') as string;

			if (iframeDocument.readyState === 'complete') {
				waitForElement(iframeDocument, '.seatmap-container').then(
					seatmapContainer => {
						seatmapContainer.addEventListener(
							'seatmap:ready',
							function () {
								const seats =
									iframeDocument.getElementById('seats');

								(iframeWindow as any).setSingleClickSelection(
									true,
								);

								if (isMobile) {
									(
										iframeDocument.getElementsByClassName(
											'pc-list-button ',
										)[0] as any
									).click();
								}

								if (!isMobile) {
									seats?.addEventListener('mouseleave', () =>
										hideSeatHover(iframeDocument),
									);

									seats?.addEventListener(
										'mouseover',
										(event: any) =>
											addSeatHover(event, iframe),
									);
								}

								changeSeatmapLanguage(lang, iframeWindow);

								iframeDocument
									?.getElementById('seatmapShoppingCartBtn')
									?.addEventListener('click', () => {
										setTimeout(() => {
											const selectedSeats = (
												iframeWindow as any
											).getAllSelectedSeats();
											setSelection(selectedSeats);
											trackEvent({
												eventName:
													'Select Page CTA Clicked',
												label: 'Add to shopping cart',
												[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]:
													id,
											});
										}, 100);
									});

								setIframeLoaded(true);
							},
						);
					},
				);

				waitForElement(iframeDocument, '.seatmap-viewer-plugin').then(
					(ele: any) => {
						ele.addEventListener(
							'seatmapViewer:selection-changed',
							(event: any) => {
								event?.detail?.selection &&
									setPartialSelection((prev: any) => {
										return handleSeatSelection(event, prev);
									});
							},
						);
					},
				);
			}
		},
		[router, iframeLoadingStartTime],
	);

	return {
		iframeRef,
		iframeLoaded,
		selection,
		reservationLoading,
		completeProgressBar,
	};
};
