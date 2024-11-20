import {
	createRef,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { connect, useDispatch } from 'react-redux';
import Router, { withRouter } from 'next/router';
import cookie from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import Calendar from 'Containers/common/calendar';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import ReservationModal from 'Containers/desktop/lofiReservationConfirmationModal';
import GenericDrawer from 'Containers/mobile/genericDrawer';

import Accordion from 'Components/common/accordion';
import BroadwayBottombar from 'Components/common/broadway/bottombar';
import BroadwaySvg from 'Components/common/broadway/broadwaySvg';
import { BookingItineraryCard } from 'Components/common/broadwayItineraryCard';
import { BroadwaySeatmapSelector } from 'Components/common/broadwaySeatmapSelector';
import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
import RenderOneOf from 'Components/common/renderOneOf';
import { ReservationLoaderModal } from 'Components/common/reservationLoaderModal';
import { ServiceFeesSubtext } from 'Components/common/serviceFeesSubtext';
import SingleTypePaxSelector from 'Components/common/singleTypePaxSelector';
import Timer from 'Components/common/timer';
import SlimModal from 'Components/desktop/genericSlimModal';
import TimeSelector from 'Components/mobile/timeSelector';

import {
	CalendarIcon,
	ChairIcon,
	ClockIcon,
	TicketIcon,
} from 'Assets/svg/bookingPage';
import { ChevronWithBoundingBox } from 'Assets/svg/productPage';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import {
	trackEvent,
	trackItineraryEditButtonClicked,
	trackMwebDrawer,
	trackPageLoaded,
	trackPageView,
} from 'Utils/analytics';
import {
	areAllBroadwaySectionsSoldOut,
	bookingFlowPush,
	getBroadwayVariantPrice,
	getDefaultPaxType,
	getSortedTourSlotsProps,
	getValidBroadwayPax,
	isTourAvailableAtFilteredTime,
	saveBroadwaySoldOutSectionSession,
} from 'Utils/bookingFlowUtils';
import {
	getSelectedNumberFromMap,
	getSelectSlotDateTimeString,
} from 'Utils/bookingUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import PlatformUtils from 'Utils/platformUtils';
import { filterInventoriesByDate } from 'Utils/pricingUtils';
import { moveContainer, smoothScroll } from 'Utils/scrollUtils';
import { read, remove } from 'Utils/sessionStoreUtil';
import {
	getRemValueForAllScreenSizes,
	getRemValuesForStyling,
} from 'Utils/stylingUtils';
import { filterAndRemovePolygons } from 'Utils/svgUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

import { fetchReserveSessionKey } from 'Thunks/reserve';
import { cancelReservation } from 'Actions/reserve';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BROADWAY_SVG_INCLUDED_TGIDS } from 'Constants/broadwayInclusion';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BROADWAY_ACCORDION,
	BROADWAY_MAX_PAX,
	BROADWAY_SEAT_SELECTION_VISUALIZATION,
	BROADWAY_TIMER_DEFAULT,
	CALENDAR_CONSTS,
	COOKIE,
	ERROR_MESSAGES,
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
	RESERVATION_SESSION_STORAGE_KEY,
	RIV_CHAIR_ANIMATION,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const AccordionHeading = styled.div<{
	isDesktop: boolean;
	isFirst: boolean;
	isDisabled?: boolean;
}>`
	${({ isDesktop, isFirst }) => {
		const paddingTop = getRemValueForAllScreenSizes(32, isDesktop),
			paddingBottom = getRemValueForAllScreenSizes(20, isDesktop);
		if (typeof paddingTop === 'number') {
			return `padding:${
				isFirst ? 0 : paddingTop
			}rem 0 ${paddingBottom}rem;`;
		} else {
			let style = '';
			Object.keys(paddingTop).map((minResolution, index) => {
				if (index === 0) {
					style += `padding:${
						isFirst ? 0 : paddingTop[minResolution]
					}rem 0 ${
						// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
						paddingBottom[minResolution]
					}rem;`;
				}
				style += `@media (min-width: ${minResolution}px){
					padding:${isFirst ? 0 : paddingTop[minResolution]}rem 0 ${
					// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
					paddingBottom[minResolution]
				}rem;
				}`;
			});
			return style;
		}
	}}
	&.accordion-heading h2 {
		display: flex !important;
		align-items: center;
		span {
			color: ${({ isDisabled }) =>
				isDisabled ? colors.GREY_DS.G4a : colors.GREY_DS.G3};
			${({ isDesktop }) =>
				isDesktop
					? `${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};`
					: `
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			`}
		}
	}
	svg {
		display: inline-block;
		${({ isDesktop }) =>
			getRemValuesForStyling(
				{ 'margin-right': isDesktop ? 12 : 8 },
				isDesktop,
			)}
		vertical-align: sub;
	}
	.selection {
		color: #444444;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
		margin: 0.5rem 0 0 1.75rem;
	}
`;

const PageWrapper = styled.div<{
	isDesktop?: boolean;
	isExperiment?: boolean;
	isMb?: boolean;
}>`
	display: flex;
	max-width: 1200px;
	gap: ${({ isExperiment }) => (isExperiment ? '1.5rem' : '0')};
	justify-content: space-between;
	${({ isDesktop }) =>
		isDesktop
			? `
            margin: 40px auto;
            @media screen and (max-width: 1248px) {
                padding: 0 1.5rem;
            }`
			: `margin: 32px auto 0;`}
	${({ isDesktop, isExperiment, isMb }) =>
		isDesktop && isExperiment && isMb && 'padding-bottom: 5rem !important;'}
`;

const BookingBoxWrapper = styled.div`
	width: 32%;
`;

const BookingWrapper = styled.div<{
	isDesktop: boolean;
	ctaEnabled: boolean;
	isExperiment?: boolean;
}>`
	width: ${({ isDesktop, isExperiment }) =>
		isDesktop ? (isExperiment ? `50%` : `66%`) : `100%`};
	flex-shrink: 0;
	${({ isDesktop, ctaEnabled }) =>
		!isDesktop &&
		ctaEnabled &&
		getRemValuesForStyling({ 'margin-bottom': 92 })}
`;

const ButtonWrapper = styled.div<{
	$isDesktop: boolean;
	$ctaEnabled: boolean;
	$maxWidth?: string;
}>`
	margin-top: 2rem;
	max-width: ${({ $maxWidth }) => $maxWidth};
	${({ $isDesktop }) =>
		!$isDesktop
			? `${getRemValuesForStyling({
					'margin-top': 16,
					'margin-bottom': 12,
					'margin-left': 24,
					'margin-right': 24,
			  })}`
			: ``}
	${({ $ctaEnabled, $isDesktop }) =>
		$ctaEnabled && !$isDesktop
			? `position:fixed;bottom:0;width:100%;left:0;background-color:#fff;margin:0;${getRemValuesForStyling(
					{
						'padding-top': 16,
						'padding-bottom': 12,
						'padding-left': 24,
						'padding-right': 24,
					},
			  )}box-shadow:0px -2px 12px rgba(84, 84, 84, 0.1);`
			: ``}
`;

const ModalCTASectionWrapper = styled.div<{
	isDesktop?: boolean;
	addPadding?: boolean;
	gap?: any;
}>`
	display: flex;
	flex-direction: column;
	gap: ${({ gap }) => gap ?? '0.625rem'};
	justify-content: space-between;
	${({ isDesktop, addPadding }) =>
		addPadding && isDesktop
			? getRemValuesForStyling(
					{
						'padding-left': 24,
						'padding-right': 24,
						'padding-bottom': 24,
					},
					isDesktop,
			  )
			: ''}
`;

export const ModalCTAWrapper = styled.div`
	&:only-child {
		width: 100%;
		max-width: none;
	}
`;

const ModalCTAButtonWrapper = styled.div<{ marginBottom?: string }>`
	width: 100%;
	margin-bottom: ${({ marginBottom }) => marginBottom};
`;

const ExperimentalCTAWrapper = styled.div`
	display: flex;
	flex-direction: row-reverse;
	gap: 0.5rem;
	margin-top: 0.75rem;
`;

export const ReleaseModalWrapper = styled.div`
	${({
		// @ts-expect-error TS(2339): Property 'isDesktop' does not exist on type
		isDesktop,
	}) =>
		!isDesktop
			? `
    padding:1.5rem;
    h3{
        ${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
        padding-bottom:0.5rem;
        margin-bottom:1.5rem;
        border-bottom:1px solid #e2e2e2;
    }
    p{
        ${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
        margin-bottom:1rem;
    }
    `
			: `${getRemValuesForStyling(
					{ padding: 24, 'margin-bottom': 24 },
					isDesktop,
			  )}`}
`;

const BroadwaySelectPage = ({
	id,
	pricing,
	booking,
	availableSeatsMap,
	onDateChange,
	onTimeChange,
	onTourChange,
	onVariantChange,
	product,
	onPeopleChange,
	params: { lang },
	isPriceFetchInProgress,
	domainConfig,
	isDesktop,
}: any) => {
	const {
		selectedDate,
		selectedTime,
		selectionMap,
		selectedTourId,
		selectedVariantId,
	} = booking;

	const [isExperiment, toggleExperiment] = useState<boolean | null>(null);
	const [disableHifiMap, toggleHifiMap] = useState<boolean>(false);
	const [fetchedSvg, setFetchedSvg] = useState<string | null>(null);
	const [experimentalSeatSvg, setExperimentalSeatSvg] = useState<
		string | null
	>(null);

	useLayoutEffect(() => {
		if (BROADWAY_SVG_INCLUDED_TGIDS.includes(Number(id))) {
			toggleExperiment(true);
			const sandboxCookie = cookie.get(COOKIE.SANDBOX_ID as any);
			const hsid = sandboxCookie['h-sid'];
			if (!hsid || hsid === HSID_DEFAULT_VALUE) {
				toggleExperiment(false);
				return;
			}

			const showExperiment =
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.BROADWAY_SVG_EXPERIMENT,
					hsid,
				) === VARIANTS.TREATMENT;

			toggleHifiMap(showExperiment);
		} else {
			toggleExperiment(false);
		}
	}, []);

	const [highlightedTourId, setHighlightedTourId] = useState(
		selectedTourId ?? 0,
	);

	const sortedSlotsProps = useMemo(
		() =>
			getSortedTourSlotsProps({
				pricing,
				date: selectedDate,
				filteredTime: selectedTime,
				highlightedTourId: highlightedTourId,
				availableSeatsMap,
			}),
		[
			pricing,
			selectedDate,
			selectedTime,
			highlightedTourId,
			availableSeatsMap,
		],
	);

	const filterSvg = useCallback(
		(svgData: string) => {
			const filteredTourIds: string[] = [];
			sortedSlotsProps.forEach((tourItem: any) => {
				const { showTour } = tourItem;
				const isAvailable = isTourAvailableAtFilteredTime(tourItem);
				if (isAvailable && showTour)
					filteredTourIds.push(String(tourItem.tour.id));
			});
			return filterAndRemovePolygons(svgData, filteredTourIds) as string;
		},
		[sortedSlotsProps],
	);

	useEffect(() => {
		(async () => {
			if (id && isExperiment && !fetchedSvg) {
				try {
					const svgData = await fetch(
						`https://tourlandish.s3.amazonaws.com/lofi-seatmaps/generated/${id}.svg`,
					);
					const svgString = await svgData.text();
					setFetchedSvg(svgString);
				} catch (err) {
					setFetchedSvg(null);
				}
			}
		})();
	}, [filterSvg, id, isExperiment]);

	useEffect(() => {
		if (fetchedSvg) {
			const filteredSvg = filterSvg(fetchedSvg);
			setExperimentalSeatSvg(filteredSvg);
		}
	}, [filterSvg, fetchedSvg]);

	const getStartingAccordion = () => {
		switch (true) {
			case !!selectedTourId:
			case !!selectionMap &&
				Object.values(selectionMap)?.some(paxNum => Number(paxNum) > 0):
				return { step: BROADWAY_ACCORDION.TOUR, isOpen: true };
			case !!selectedTime:
				return { step: BROADWAY_ACCORDION.PAX, isOpen: true };
			case !!selectedDate:
				return { step: BROADWAY_ACCORDION.TIME, isOpen: true };
			default:
				return { step: BROADWAY_ACCORDION.DATE, isOpen: true };
		}
	};

	const dispatch = useDispatch();
	const reserveAPIfetchController = useRef<AbortController | null>(null);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const seatSelectionRef = useRef<HTMLDivElement>(null);

	const [activeAccordion, setActiveAccordion] = useState(
		getStartingAccordion(),
	);
	const [pageLoaded, setPageLoaded] = useState(false);
	const [pageViewed, setPageViewed] = useState(false);
	const [ctaEnabled, setCtaEnabled] = useState(false);
	const [completeProgressBar, setCompleteProgressBar] = useState(false);
	const showConfirmModalTransition = useRef(false);
	const [displayModal, setDisplayModal] = useState<
		boolean | 'loader' | 'confirmation' | 'soldout' | 'release' | 'timeout'
	>(false);
	const [hoveredTour, setHoveredTour] = useState(null) as any;

	const bookingHeaderRef = createRef();
	const calendarRef = createRef();
	const timeSelectorRef = createRef();
	const paxSelectorRef = createRef();
	const seatmapSelectorRef = createRef();
	const flowType = ANALYTICS_FLOW_TYPE.LOFI_SEATMAP;
	const mbName = domainConfig.name === 'Headout' ? null : domainConfig.name;
	const showSeatmap = disableHifiMap
		? false
		: BROADWAY_SEAT_SELECTION_VISUALIZATION.includes(parseInt(id));

	if (!pageViewed) {
		setPageViewed(true);
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
		});
	}

	useEffect(() => {
		if (!pricing || !product) return;
		setPageLoaded(true);

		if (!pageLoaded) {
			trackPageLoaded({
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
				[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
				pageType: PAGE_TYPE.SELECT,
			});
		}
	}, [pageLoaded, pricing, product]);

	useEffect(() => {
		const savedSessions = JSON.parse(read('reservationSessions'));
		const seatsObject = savedSessions?.[id]?.[selectedVariantId]?.seats;

		displayModal !== false &&
			trackEvent({
				eventName: 'Select Page Drawer Opened',
				'Drawer Type': displayModal,
				...(displayModal === 'confirmation' && seatsObject?.length
					? {
							'Tour Id': selectedTourId,
							'Variant Id': selectedVariantId,
							'Seat Row': seatsObject[0]?.row,
							'Seat Number': seatsObject[0]?.seatNumbers[0],
							'Seat Section Code': seatsObject[0]?.section,
					  }
					: {}),
			});
	}, [displayModal, selectedTourId, selectedVariantId, id]);

	useEffect(() => {
		const linkTagFound = Boolean(
			document.querySelector('link#reserve-chair-animation'),
		);
		if (linkTagFound) return;
		const linkElement = document.createElement('link');
		linkElement.rel = 'preload';
		linkElement.href = RIV_CHAIR_ANIMATION;
		linkElement.as = 'fetch';
		linkElement.crossOrigin = 'anonymous';
		linkElement.id = 'reserve-chair-animation';
		document.head.appendChild(linkElement);
	}, []);

	useBodyScrollLock(Boolean(displayModal));

	if (!booking || !pricing || isPriceFetchInProgress || isExperiment === null)
		return <PageLoader />;

	const slotClickHandler = (tour: any) => {
		const { id: tourId, variantId } = tour;
		const { tours, availabilities } = pricing;
		const { groupSize } = booking;

		const inventoriesForDate = filterInventoriesByDate(
			availabilities,
			selectedDate,
		).filter(
			(inventory: any) =>
				inventory.startTime === selectedTime &&
				inventory.tourId === tourId,
		);
		if (tours.length < 1 || inventoriesForDate.length < 1) {
			return;
		}
		setHighlightedTourId(tourId);
		onTourChange({ id, tourId, defaultSelection: false });
		onVariantChange({ id, variantId, defaultSelection: false });
		onPeopleChange({
			id,
			pricing,
			people: { selectionMap, groupSize },
		});
		setCtaEnabled(true);
	};

	const getTimeSlots = () => {
		return Object.keys(
			selectedDate
				? pricing.inventoryMapByDateTime[selectedDate] ?? []
				: [],
		);
	};
	const getVariantName = () => {
		return product.variants.filter(
			(variant: any) => variant.id === selectedVariantId,
		)[0]?.name;
	};
	const isReservationExpired = (tourId: any, variantId: any) => {
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
		if (
			!savedSessions ||
			!savedSessions[tourId] ||
			!savedSessions[tourId][variantId]
		)
			return true;
		const expiryTime = new Date(
				savedSessions[tourId][variantId].reserveSessionExpiry,
			),
			currentTime = new Date();
		return currentTime >= expiryTime;
	};
	const isSameBookingDetails = (tourId: any, variantId: any, pax: any) => {
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
		if (
			!savedSessions ||
			!savedSessions[tourId] ||
			!savedSessions[tourId][variantId]
		)
			return false;
		const { date, time, paxNumber } = savedSessions[tourId][variantId];
		return (
			selectedDate === date && selectedTime === time && paxNumber === pax
		);
	};
	const ctaClickHandler = () => {
		trackEvent({
			eventName: 'Select Page CTA Clicked',
			Label: 'Get Seats',
		});
		setDisplayModal(prevModal => {
			prevModal !== false &&
				trackEvent({
					eventName: 'Select Page Drawer Closed',
					'Drawer Type': prevModal,
				});
			return 'loader';
		});
		const pax = getSelectedNumberFromMap(
			getDefaultPaxType(pricing),
			selectionMap,
		);
		if (
			!isSameBookingDetails(id, selectedVariantId, pax) ||
			isReservationExpired(id, selectedVariantId)
		) {
			const controller = new AbortController();
			reserveAPIfetchController.current = controller;
			(
				dispatch(
					fetchReserveSessionKey({
						id,
						selectedDate,
						selectedTime,
						selectedPax: pax,
						selectedVariantId,
						selectedTourId,
						signal: reserveAPIfetchController?.current.signal,
					}),
				) as any
			).then((errStatus: any) => {
				if (errStatus?.message === ERROR_MESSAGES.USER_ABORTED) {
					dispatch(cancelReservation({ id, selectedVariantId }));
				} else {
					setCompleteProgressBar(true);
					timerRef.current = setTimeout(() => {
						timerRef.current = null;
						setCompleteProgressBar(false);
						showConfirmModalTransition.current = true;
						setDisplayModal(prevModal => {
							prevModal !== false &&
								trackEvent({
									eventName: 'Select Page Drawer Closed',
									'Drawer Type': prevModal,
								});
							return errStatus === undefined
								? 'confirmation'
								: 'soldout';
						});
					}, 1100);
				}
				reserveAPIfetchController.current = null;
			});
		} else {
			setDisplayModal(prevModal => {
				prevModal !== false &&
					trackEvent({
						eventName: 'Select Page Drawer Closed',
						'Drawer Type': prevModal,
					});
				return 'confirmation';
			});
		}
	};
	const navigateToCheckout = () => {
		const stage = BOOKING_FLOW_STAGE.CHECKOUT;
		const people = getValidBroadwayPax(
			pricing,
			selectedDate,
			selectedTime,
			selectionMap,
		);

		const flowParams = {
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery(people),
		};
		bookingFlowPush(flowParams);
	};

	const isTimeAccordionDisabled = !selectedDate;
	const isPaxAccordionDisabled = isTimeAccordionDisabled || !selectedTime;
	const isTourAccordionDisabled =
		isPaxAccordionDisabled ||
		!selectionMap ||
		Object.values(selectionMap)?.every(paxNum => !paxNum);

	const removeSectionSelection = () => {
		onTourChange({ id, tourId: null, defaultSelection: true });
		onVariantChange({
			id,
			variantId: null,
			defaultSelection: true,
		});
	};

	const resetUserSelection = () => {
		remove(RESERVATION_SESSION_STORAGE_KEY);
		setActiveAccordion({ step: BROADWAY_ACCORDION.DATE, isOpen: true });
		onDateChange({ id, date: null });
		onTimeChange({ id, time: null, defaultSelection: true }, true);
		onPeopleChange({
			id,
			pricing,
			people: {
				selectionMap: null,
				groupSize: null,
				defaultSelection: true,
			},
		});
		removeSectionSelection();
		smoothScroll(calendarRef.current, 200, () => {}, null, false, 80);
	};
	const getDOMRefFromStage = (stage: any) => {
		switch (stage.step) {
			case BROADWAY_ACCORDION.DATE:
				return calendarRef.current;
			case BROADWAY_ACCORDION.TIME:
				return timeSelectorRef.current;
			case BROADWAY_ACCORDION.PAX:
				return paxSelectorRef.current;
			case BROADWAY_ACCORDION.TOUR:
				return seatmapSelectorRef.current;
		}
	};

	const onLayerClose = () => {
		if (timerRef.current) {
			clearTimeout(timerRef.current);
			setCompleteProgressBar(false);
		}
		if (displayModal === 'soldout')
			areAllBroadwaySectionsSoldOut({
				pricing,
				date: selectedDate,
				time: selectedTime,
				tgid: id,
			})
				? resetUserSelection()
				: removeSectionSelection();
		reserveAPIfetchController.current?.abort();
		setDisplayModal(prevModal => {
			prevModal !== false &&
				trackEvent({
					eventName: 'Select Page Drawer Closed',
					'Drawer Type': prevModal,
					'Triggered By': 'User',
				});
			return false;
		});
	};

	// @ts-expect-error TS(7006): Parameter 'nextStage' implicitly has an 'any' type... Remove this comment to see the full error message
	const stageChangeHandler = (nextStage, reset = true, scroll) => {
		setActiveAccordion(nextStage);
		if (reset)
			switch (nextStage.step) {
				case BROADWAY_ACCORDION.DATE:
					onDateChange({ id, date: null });
					onTimeChange(
						{ id, time: null, defaultSelection: true },
						true,
					);
					onPeopleChange({
						id,
						pricing,
						people: {
							selectionMap: null,
							groupSize: null,
							defaultSelection: true,
						},
					});
					onTourChange({ id, tourId: null, defaultSelection: true });
					onVariantChange({
						id,
						variantId: null,
						defaultSelection: true,
					});
					break;
				case BROADWAY_ACCORDION.TIME:
					onTimeChange(
						{ id, time: null, defaultSelection: true },
						true,
					);
					onPeopleChange({
						id,
						pricing,
						people: {
							selectionMap: null,
							groupSize: null,
							defaultSelection: true,
						},
					});
					onTourChange({ id, tourId: null, defaultSelection: true });
					onVariantChange({
						id,
						variantId: null,
						defaultSelection: true,
					});
					break;
				case BROADWAY_ACCORDION.PAX:
					onPeopleChange({
						id,
						pricing,
						people: {
							selectionMap: null,
							groupSize: null,
							defaultSelection: true,
						},
					});
					onTourChange({ id, tourId: null, defaultSelection: true });
					onVariantChange({
						id,
						variantId: null,
						defaultSelection: true,
					});
					break;
				case BROADWAY_ACCORDION.TOUR:
					onTourChange({ id, tourId: null, defaultSelection: true });
					onVariantChange({
						id,
						variantId: null,
						defaultSelection: true,
					});
					break;
				default:
					break;
			}
		if (scroll && isDesktop) {
			const domRef = getDOMRefFromStage(nextStage);
			smoothScroll(domRef, 200, () => {}, null, false, 80);
		}
	};

	const getDropdownName = (step: any) => {
		switch (step) {
			case BROADWAY_ACCORDION.DATE:
				return strings.BROADWAY_SELECT.HEADERS.DATE_SELECTION_HEADER;
			case BROADWAY_ACCORDION.TIME:
				return strings.BROADWAY_SELECT.HEADERS.TIME_SELECTION_HEADER;
			case BROADWAY_ACCORDION.PAX:
				return strings.BROADWAY_SELECT.HEADERS.PAX_SELECTION_HEADER;
			case BROADWAY_ACCORDION.TOUR:
				return strings.BROADWAY_SELECT.HEADERS.SEAT_SELECTION_HEADER;
		}
	};

	const handleAccordionToggle = (currentStep: any, isAccordionOpen: any) => {
		trackEvent({
			eventName: 'Select Page Dropdown Clicked',
			Action: isAccordionOpen ? 'Expand' : 'Contract',
			'Dropdown Name': getDropdownName(currentStep.step),
		});
		setActiveAccordion({
			step: currentStep.step,
			isOpen: isAccordionOpen,
		});
	};

	const getCalendarMarkup = () => (
		<Accordion
			header={
				<AccordionHeading
					// @ts-expect-error TS(2769): No overload matches this call.
					ref={calendarRef}
					isFirst={true}
					isDesktop={isDesktop}
					isOpen={
						activeAccordion.step === BROADWAY_ACCORDION.DATE &&
						activeAccordion.isOpen
					}
					className={'accordion-heading'}
				>
					<h2 className='block'>
						<CalendarIcon color={colors.GREY_DS.G3} />
						<span>
							{
								strings.BROADWAY_SELECT.HEADERS
									.DATE_SELECTION_HEADER
							}
						</span>
					</h2>

					<Conditional if={!isDesktop}>
						<Conditional
							if={
								selectedDate &&
								(activeAccordion.step !==
									BROADWAY_ACCORDION.DATE ||
									(activeAccordion.step ===
										BROADWAY_ACCORDION.DATE &&
										!activeAccordion.isOpen))
							}
						>
							<p className='selection'>
								{getSelectSlotDateTimeString(
									booking,
									pricing,
									'EN',
									false,
								)}
							</p>
						</Conditional>
					</Conditional>
				</AccordionHeading>
			}
			clickableRegion='header'
			addHeaderPadding={false}
			addHeadingMargin={false}
			isAccordionPanelOpen={
				activeAccordion.step === BROADWAY_ACCORDION.DATE
			}
			useOpenOverrideForOpenStateCalculation={true}
			openHandler={{
				handleSelection: handleAccordionToggle,
				// @ts-expect-error TS(2322): Type '{ step: string; isOpen: true; }' is not assi... Remove this comment to see the full error message
				currentStep: { step: BROADWAY_ACCORDION.DATE, isOpen: true },
			}}
			isBroadway
			isDesktop={isDesktop}
			isFirst
			customIcon={<ChevronWithBoundingBox />}
		>
			<Calendar
				id={id}
				isSvg
				useGetTicketsClicked={false}
				isGetTicketsClicked
				isStaticPositioned={true}
				onDateChange={() => {
					// @ts-expect-error TS(2554): Expected 3 arguments, but got 1.
					stageChangeHandler({
						step: BROADWAY_ACCORDION.TIME,
						isOpen: true,
					});
				}}
				calendarTypeOverride={
					CALENDAR_CONSTS.CAL_TYPES.REGULAR_CALENDAR
				}
				allowPageScroll
			/>
		</Accordion>
	);
	const getTimeSelectorMarkup = () => (
		<Accordion
			header={
				<AccordionHeading
					isDisabled={selectedDate === null}
					// @ts-expect-error TS(2769): No overload matches this call.
					ref={timeSelectorRef}
					isDesktop={isDesktop}
					isBroadway={true}
					className={'accordion-heading'}
				>
					<h2 className='block'>
						<ClockIcon
							color={
								isTimeAccordionDisabled
									? colors.GREY_DS.G4a
									: colors.GREY_DS.G3
							}
						/>
						<span>
							{
								strings.BROADWAY_SELECT.HEADERS
									.TIME_SELECTION_HEADER
							}
						</span>
					</h2>

					<Conditional if={!isDesktop}>
						<Conditional
							if={
								selectedTime &&
								(activeAccordion.step !==
									BROADWAY_ACCORDION.TIME ||
									(activeAccordion.step ===
										BROADWAY_ACCORDION.TIME &&
										!activeAccordion.isOpen))
							}
						>
							<p className='selection'>
								{getHumanReadableTime(selectedTime)}
							</p>
						</Conditional>
					</Conditional>
				</AccordionHeading>
			}
			clickableRegion='header'
			addHeaderPadding={false}
			isAccordionPanelOpen={
				activeAccordion.step === BROADWAY_ACCORDION.TIME
			}
			useOpenOverrideForOpenStateCalculation={true}
			isDisabled={isTimeAccordionDisabled}
			openHandler={{
				handleSelection: handleAccordionToggle,
				// @ts-expect-error TS(2322): Type '{ step: string; isOpen: true; }' is not assi... Remove this comment to see the full error message
				currentStep: { step: BROADWAY_ACCORDION.TIME, isOpen: true },
			}}
			isBroadway
			isDesktop={isDesktop}
			customIcon={<ChevronWithBoundingBox />}
		>
			<TimeSelector
				id={id}
				onTimeSlotChange={onTimeChange}
				timeSlots={getTimeSlots()}
				date={selectedDate}
				filteredTime={selectedTime}
				useBroadwayFlowStyling={true}
				isDesktop={isDesktop}
				isBroadway={true}
				broadwayClick={{
					handleDateSelection: stageChangeHandler,
					nextStep: { step: BROADWAY_ACCORDION.PAX, isOpen: true },
				}}
			/>
		</Accordion>
	);
	const getPaxSelectionMarkup = () => (
		<Accordion
			header={
				<AccordionHeading
					isDisabled={selectedDate === null || selectedTime === null}
					// @ts-expect-error TS(2769): No overload matches this call.
					ref={paxSelectorRef}
					isDesktop={isDesktop}
					className={'accordion-heading'}
				>
					<h2 className='block'>
						<TicketIcon
							color={
								isPaxAccordionDisabled
									? colors.GREY_DS.G4a
									: colors.GREY_DS.G3
							}
						/>
						<span>
							{
								strings.BROADWAY_SELECT.HEADERS
									.PAX_SELECTION_HEADER
							}
						</span>
					</h2>

					<Conditional if={!isDesktop}>
						<Conditional
							if={
								(!!selectionMap &&
									Object.values(selectionMap)?.some(
										paxNum => Number(paxNum) > 0,
									) &&
									activeAccordion.step !==
										BROADWAY_ACCORDION.PAX) ||
								(activeAccordion.step ===
									BROADWAY_ACCORDION.PAX &&
									!activeAccordion.isOpen)
							}
						>
							<p className='selection'>
								{getSelectedNumberFromMap(
									getDefaultPaxType(pricing),
									selectionMap,
								)}
							</p>
						</Conditional>
					</Conditional>
				</AccordionHeading>
			}
			clickableRegion='header'
			addHeaderPadding={false}
			isAccordionPanelOpen={
				activeAccordion.step === BROADWAY_ACCORDION.PAX
			}
			isDisabled={isPaxAccordionDisabled}
			useOpenOverrideForOpenStateCalculation={true}
			openHandler={{
				handleSelection: handleAccordionToggle,
				// @ts-expect-error TS(2322): Type '{ step: string; isOpen: true; }' is not assi... Remove this comment to see the full error message
				currentStep: { step: BROADWAY_ACCORDION.PAX, isOpen: true },
			}}
			isBroadway
			isDesktop={isDesktop}
			customIcon={<ChevronWithBoundingBox />}
		>
			<SingleTypePaxSelector
				id={id}
				pricing={pricing}
				booking={booking}
				onPeopleChange={onPeopleChange}
				maxPax={BROADWAY_MAX_PAX}
				broadwayClick={{
					handleDateSelection: stageChangeHandler,
					nextStep: { step: BROADWAY_ACCORDION.TOUR, isOpen: true },
				}}
				isDesktop={isDesktop}
			/>
		</Accordion>
	);
	const getSeatmapSelectionMarkup = () => (
		<Accordion
			skipPadding={isExperiment && !PlatformUtils.isDesktop()}
			header={
				<AccordionHeading
					isDisabled={isTourAccordionDisabled}
					// @ts-expect-error TS(2769): No overload matches this call.
					ref={seatmapSelectorRef}
					isLast={true}
					isDesktop={isDesktop}
					className={'accordion-heading'}
				>
					<h2 className='block'>
						<ChairIcon
							color={
								isTourAccordionDisabled
									? colors.GREY_DS.G4a
									: colors.GREY_DS.G3
							}
						/>
						<span>
							{
								strings.BROADWAY_SELECT.HEADERS
									.SEAT_SELECTION_HEADER
							}
						</span>
					</h2>
					<Conditional
						if={
							activeAccordion.step === BROADWAY_ACCORDION.TOUR &&
							activeAccordion.isOpen
						}
					>
						<ServiceFeesSubtext
							pricing={pricing}
							booking={booking}
							id={id}
						/>
					</Conditional>
					<Conditional if={!isDesktop}>
						<Conditional
							if={
								selectedTourId &&
								(activeAccordion.step !==
									BROADWAY_ACCORDION.TOUR ||
									(activeAccordion.step ===
										BROADWAY_ACCORDION.TOUR &&
										!activeAccordion.isOpen))
							}
						>
							<p className='selection'>{getVariantName()}</p>
						</Conditional>
					</Conditional>
				</AccordionHeading>
			}
			clickableRegion='header'
			addHeaderPadding={false}
			isAccordionPanelOpen={
				activeAccordion.step === BROADWAY_ACCORDION.TOUR
			}
			isDisabled={isTourAccordionDisabled}
			useOpenOverrideForOpenStateCalculation={true}
			openHandler={{
				handleSelection: handleAccordionToggle,
				// @ts-expect-error TS(2322): Type '{ step: string; isOpen: true; }' is not assi... Remove this comment to see the full error message
				currentStep: { step: BROADWAY_ACCORDION.TOUR, isOpen: true },
			}}
			isBroadway
			isDesktop={isDesktop}
			isLast
			ref={seatSelectionRef}
			customIcon={<ChevronWithBoundingBox />}
			onOpen={() => {
				if (isExperiment) {
					setTimeout(() => {
						moveContainer(
							window,
							seatSelectionRef?.current as HTMLDivElement,
							50,
						);
					}, 300);
				} else {
					setTimeout(() => {
						moveContainer(
							window,
							seatSelectionRef?.current as HTMLDivElement,
							50,
						);
					}, 300);
				}
			}}
			isExperiment={isExperiment}
		>
			<BroadwaySeatmapSelector
				id={id}
				availableSeatsMap={availableSeatsMap}
				variantSelected={setCtaEnabled}
				isDesktop={isDesktop}
				isExperiment={isExperiment}
				highlightedTourId={highlightedTourId}
				setHighlightedTourId={setHighlightedTourId}
				hoveredTour={hoveredTour}
				setHoveredTour={setHoveredTour}
				svgData={experimentalSeatSvg}
				activeAccordion={activeAccordion}
			/>
		</Accordion>
	);
	const onTimeOver = () => {
		setDisplayModal(prevModal => {
			prevModal !== false &&
				trackEvent({
					eventName: 'Select Page Drawer Closed',
					'Drawer Type': prevModal,
				});
			return 'timeout';
		});
	};
	const itineraryEditHandlers = {
		date: () => {
			trackItineraryEditButtonClicked(BROADWAY_ACCORDION.DATE);
			stageChangeHandler(
				{
					step: BROADWAY_ACCORDION.DATE,
					isOpen: true,
				},
				false,
				true,
			);
		},
		time: () => {
			trackItineraryEditButtonClicked(BROADWAY_ACCORDION.TIME);
			stageChangeHandler(
				{
					step: BROADWAY_ACCORDION.TIME,
					isOpen: true,
				},
				false,
				true,
			);
		},
		pax: () => {
			trackItineraryEditButtonClicked(BROADWAY_ACCORDION.PAX);
			stageChangeHandler(
				{
					step: BROADWAY_ACCORDION.PAX,
					isOpen: true,
				},
				false,
				true,
			);
		},
		variant: () => {
			trackItineraryEditButtonClicked(BROADWAY_ACCORDION.TOUR);
			stageChangeHandler(
				{
					step: BROADWAY_ACCORDION.TOUR,
					isOpen: true,
				},
				false,
				true,
			);
		},
	};

	const getModalMarkup = () => {
		if (!displayModal) return null;
		const savedSessions = JSON.parse(read('reservationSessions'));
		let modalContent = null,
			ctaContent = null;
		const { selectionMap } = booking;
		const defaultPaxType = getDefaultPaxType(pricing);
		const selectedPax = selectionMap?.[defaultPaxType];
		const seatsObject = savedSessions?.[id]?.[selectedVariantId]?.seats;
		const selectedSeatsInfo = `${seatsObject?.map(
			({ row, seatNumbers }: any) =>
				seatNumbers.map((seatNum: any) => ` ${row}${seatNum}`),
		)}`;
		const expiryTime = new Date(
			savedSessions?.[id]?.[selectedVariantId]?.reserveSessionExpiry,
		);
		switch (displayModal) {
			case 'loader':
				modalContent = (
					<ReservationLoaderModal
						isDesktop={isDesktop}
						completeProgressBar={completeProgressBar}
					/>
				);
				break;
			case 'confirmation':
				ctaContent = (
					<>
						{disableHifiMap && !isDesktop ? (
							<ExperimentalCTAWrapper>
								<ModalCTAButtonWrapper
									marginBottom={
										disableHifiMap ? '0' : '0.75rem'
									}
								>
									<Button
										as='button'
										onClick={() => {
											trackEvent({
												eventName:
													'Select Page CTA Clicked',
												Label: 'Confirm',
												'Drawer Type': 'confirmation',
											});
											navigateToCheckout();
										}}
										primaryText={
											strings.BROADWAY_SELECT
												.BUTTON_CONFIRM
										}
										size='medium'
										state='default'
										btnType='primary'
										variant='primary'
										data-qa-marker={
											'cta-proceed-to-payment'
										}
										data-qa-id={'cta-proceed-to-payment'}
									/>
								</ModalCTAButtonWrapper>
								<ModalCTAButtonWrapper
									marginBottom={
										disableHifiMap && !isDesktop
											? '0'
											: '0.75rem'
									}
								>
									<Button
										as='button'
										primaryText={
											strings.BROADWAY_SELECT
												.BUTTON_CANCEL
										}
										size='medium'
										state='default'
										btnType='primary'
										variant='tertiary'
										onClick={() => {
											trackEvent({
												eventName:
													'Select Page CTA Clicked',
												Label: 'Cancel',
												'Drawer Type': 'confirmation',
											});
											setDisplayModal(prevModal => {
												prevModal !== false &&
													trackEvent({
														eventName:
															'Select Page Drawer Closed',
														'Drawer Type':
															prevModal,
													});
												return 'release';
											});
										}}
										data-qa-marker={'cta-cancel'}
										data-qa-id={'cta-cancel'}
									/>
								</ModalCTAButtonWrapper>
							</ExperimentalCTAWrapper>
						) : (
							<ModalCTASectionWrapper gap='0rem'>
								<ModalCTAButtonWrapper marginBottom={'0.75rem'}>
									<Button
										as='button'
										onClick={() => {
											trackEvent({
												eventName:
													'Select Page CTA Clicked',
												Label: 'Confirm',
												'Drawer Type': 'confirmation',
											});
											navigateToCheckout();
										}}
										primaryText={
											strings.BROADWAY_SELECT
												.BUTTON_CONFIRM
										}
										size='medium'
										state='default'
										btnType='primary'
										variant='primary'
										data-qa-marker={
											'cta-proceed-to-payment'
										}
										data-qa-id={'cta-proceed-to-payment'}
									/>
								</ModalCTAButtonWrapper>
								<ModalCTAButtonWrapper
									marginBottom={
										disableHifiMap ? '0' : '0.75rem'
									}
								>
									<Button
										as='button'
										primaryText={
											strings.BROADWAY_SELECT
												.BUTTON_CANCEL
										}
										size='medium'
										state='default'
										btnType='primary'
										variant='tertiary'
										onClick={() => {
											trackEvent({
												eventName:
													'Select Page CTA Clicked',
												Label: 'Cancel',
												'Drawer Type': 'confirmation',
											});
											setDisplayModal(prevModal => {
												prevModal !== false &&
													trackEvent({
														eventName:
															'Select Page Drawer Closed',
														'Drawer Type':
															prevModal,
													});
												return 'release';
											});
										}}
										data-qa-marker={'cta-cancel'}
										data-qa-id={'cta-cancel'}
									/>
								</ModalCTAButtonWrapper>
							</ModalCTASectionWrapper>
						)}
					</>
				);
				modalContent = (
					<BookingItineraryCard
						addPadding
						id={id}
						ctaSection={isDesktop ? ctaContent : null}
						displayBorder={false}
						seatNumbers={`${savedSessions?.[id][
							selectedVariantId
						]?.seats.map(({ row, seatNumbers }: any) =>
							seatNumbers.map(
								(seatNum: any) => ` ${row}${seatNum}`,
							),
						)}`}
						customDisclaimerHeadingFontStyling={
							isDesktop
								? `${getFontDetailsByLabel(
										TYPE_LABELS.HEADING_SMALL,
								  )}`
								: `${getFontDetailsByLabel(
										TYPE_LABELS.SUBHEADING_LARGE,
								  )}`
						}
						seatsObject={seatsObject}
						isDesktop={isDesktop}
						isMinimapExperiment={disableHifiMap}
						svgData={experimentalSeatSvg as string}
						timer={
							<Timer
								expiryTime={expiryTime}
								text={
									strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT
								}
								onTimeOver={onTimeOver}
								isDesktop={isDesktop}
								isModal
							/>
						}
					/>
				);
				break;
			case 'timeout':
				trackEvent({
					eventName: 'Error Viewed',
					'Error Reason': `Time's Up`,
					'Tour Group ID': id,
					'Seat Selection': selectedSeatsInfo,
					'Experience Date': selectedDate,
					'Experience Time': selectedTime,
					'Pax Count': selectedPax,
				});
				ctaContent = (
					<ModalCTASectionWrapper isDesktop={isDesktop} addPadding>
						<ModalCTAWrapper>
							<Button
								as='button'
								primaryText={
									strings.BROADWAY_SELECT.TIMEOUT_CTA_TEXT
								}
								size='medium'
								state='default'
								btnType='primary'
								variant='primary'
								onClick={() => {
									trackEvent({
										eventName: 'Select Page CTA Clicked',
										Label: 'Okay',
										'Drawer Type': 'timeout',
									});
									setDisplayModal(prevModal => {
										prevModal !== false &&
											trackEvent({
												eventName:
													'Select Page Drawer Closed',
												'Drawer Type': prevModal,
											});
										return false;
									});
								}}
								data-qa-marker={'broadway-timeout-cta'}
								data-qa-id={'broadway-timeout-cta'}
							/>
						</ModalCTAWrapper>
					</ModalCTASectionWrapper>
				);
				modalContent = (
					<>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<ReleaseModalWrapper isDesktop={isDesktop}>
							<h3 className='modal-content-heading'>
								{strings.BROADWAY_SELECT.TIMEOUT_HEADING}
							</h3>
							<p className='modal-content-text'>
								{strings.BROADWAY_SELECT.TIMEOUT_TEXT}
							</p>
						</ReleaseModalWrapper>
						{isDesktop && ctaContent}
					</>
				);
				break;
			case 'release':
				ctaContent = (
					<ModalCTASectionWrapper isDesktop={isDesktop} addPadding>
						<ModalCTAWrapper>
							<Button
								as='button'
								primaryText={
									strings.BROADWAY_SELECT
										.RELEASE_SEATS_DENY_CTA_TEXT
								}
								size='medium'
								state='default'
								btnType='primary'
								variant='tertiary'
								onClick={() => {
									trackEvent({
										eventName: 'Select Page CTA Clicked',
										Label: 'Keep',
										'Drawer Type': 'release',
									});
									setDisplayModal(prevModal => {
										prevModal !== false &&
											trackEvent({
												eventName:
													'Select Page Drawer Closed',
												'Drawer Type': prevModal,
											});
										return 'confirmation';
									});
								}}
								data-qa-marker={'release-seats-deny-cta'}
								data-qa-id={'release-seats-deny-cta'}
							/>
						</ModalCTAWrapper>
						<ModalCTAWrapper>
							<Button
								as='button'
								primaryText={
									strings.BROADWAY_SELECT
										.RELEASE_SEATS_CONFIRM_CTA_TEXT
								}
								secondaryText=''
								size='medium'
								state='default'
								btnType='primary'
								variant='primary'
								onClick={() => {
									trackEvent({
										eventName: 'Select Page CTA Clicked',
										Label: 'Release',
										'Drawer Type': 'release',
									});
									setDisplayModal(prevModal => {
										prevModal !== false &&
											trackEvent({
												eventName:
													'Select Page Drawer Closed',
												'Drawer Type': prevModal,
											});
										return false;
									});
									resetUserSelection();
								}}
								data-qa-marker={'release-seats-confirm-cta'}
								data-qa-id={'release-seats-confirm-cta'}
							/>
						</ModalCTAWrapper>
					</ModalCTASectionWrapper>
				);
				modalContent = (
					<>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<ReleaseModalWrapper isDesktop={isDesktop}>
							<h3 className='modal-content-heading'>
								{
									strings.BROADWAY_SELECT
										.RELEASE_SEATS_CONFIRMATION_HEADING
								}
							</h3>
							<p className='modal-content-text'>
								{
									strings.BROADWAY_SELECT
										.RELEASE_SEATS_CONFIRMATION_TEXT
								}
							</p>
						</ReleaseModalWrapper>
						{isDesktop && ctaContent}
					</>
				);
				break;
			case 'soldout':
				trackEvent({
					eventName: 'Error Viewed',
					'Error Reason': 'Seats sold out',
					'Tour Group ID': id,
					'Seat Selection': selectedSeatsInfo,
					'Experience Date': selectedDate,
					'Experience Time': selectedTime,
					'Pax Count': selectedPax,
				});
				saveBroadwaySoldOutSectionSession({
					tgid: id,
					date: selectedDate,
					time: selectedTime,
					tourId: selectedTourId,
				});
				ctaContent = (
					<ModalCTASectionWrapper isDesktop={isDesktop} addPadding>
						<ModalCTAWrapper>
							<Button
								as='button'
								primaryText={
									strings.BROADWAY_SELECT.SOLDOUT_CTA_TEXT
								}
								size='medium'
								state='default'
								btnType='primary'
								variant='primary'
								onClick={() => {
									areAllBroadwaySectionsSoldOut({
										pricing,
										date: selectedDate,
										time: selectedTime,
										tgid: id,
									})
										? resetUserSelection()
										: removeSectionSelection();
									setDisplayModal(prevModal => {
										trackEvent({
											eventName:
												'Select Page CTA Clicked',
											Label: 'Okay',
											'Drawer Type': 'soldout',
										});
										prevModal !== false &&
											trackEvent({
												eventName:
													'Select Page Drawer Closed',
												'Drawer Type': prevModal,
											});
										return false;
									});
								}}
								data-qa-marker={'soldout-cta'}
								data-qa-id={'soldout-cta'}
							/>
						</ModalCTAWrapper>
					</ModalCTASectionWrapper>
				);
				modalContent = (
					<>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<ReleaseModalWrapper isDesktop={isDesktop}>
							<h3 className='modal-content-heading'>
								{strings.BROADWAY_SELECT.SOLDOUT_HEADING}
							</h3>
							<p className='modal-content-text'>
								{strings.BROADWAY_SELECT.SOLDOUT_TEXT}
							</p>
						</ReleaseModalWrapper>
						{isDesktop && ctaContent}
					</>
				);
				break;
		}

		if (showSeatmap && displayModal === 'confirmation') {
			if (isDesktop)
				return (
					<ReservationModal
						id={id}
						isDesktop={isDesktop}
						showTransitionState={showConfirmModalTransition}
						closeOverlay={onLayerClose}
						seatNumbers={selectedSeatsInfo}
						ctaContent={ctaContent}
						onTimeOver={onTimeOver}
						expiryTime={expiryTime}
						seatsObject={seatsObject}
					/>
				);
			setDisplayModal(false);
			const people = getValidBroadwayPax(
				pricing,
				selectedDate,
				selectedTime,
				selectionMap,
			);
			bookingFlowPush({
				id,
				lang,
				stage: BOOKING_FLOW_STAGE.SELECT,
				subStage: BOOKING_FLOW_SUBSTAGE.RESERVATION_DETAILS,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				pax: getSanitizedPaxQuery(people),
			});
			return;
		}
		const shouldShowTimer =
			displayModal === 'confirmation' || displayModal === 'release';

		return isDesktop ? (
			<SlimModal
				alertComponent={
					displayModal === 'confirmation' ||
					displayModal === 'release' ? (
						<Timer
							// @ts-expect-error
							duration={BROADWAY_TIMER_DEFAULT}
							text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
							onTimeOver={onTimeOver}
							expiryTime={expiryTime}
							isDesktop={isDesktop}
							isModal
							experimentalTimer={disableHifiMap}
						/>
					) : null
				}
				onClose={onLayerClose}
			>
				{modalContent}
			</SlimModal>
		) : (
			<GenericDrawer
				content={
					<>
						<Conditional if={shouldShowTimer && !disableHifiMap}>
							<Timer
								expiryTime={expiryTime}
								text={
									strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT
								}
								onTimeOver={onTimeOver}
								isDesktop={isDesktop}
								isModal
							/>
						</Conditional>
						{modalContent}
					</>
				}
				timer={
					<Conditional if={shouldShowTimer && disableHifiMap}>
						<Timer
							expiryTime={expiryTime}
							text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
							onTimeOver={onTimeOver}
							isDesktop={isDesktop}
							isModal
							experimentalTimer={disableHifiMap}
						/>
					</Conditional>
				}
				variantPrice={
					selectedVariantId &&
					displayModal === 'confirmation' &&
					disableHifiMap
						? getBroadwayVariantPrice({
								booking,
								pricing,
								lang,
						  })
						: 0
				}
				cta={ctaContent}
				onVisibilityChange={({ isVisible }) => {
					trackMwebDrawer({
						isOpen: isVisible,
						flowType: ANALYTICS_FLOW_TYPE.LOFI_SEATMAP,
						tgid: product.id,
						eventLabelStart: 'Broadway Confirm Selection Drawer',
						[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
					});
				}}
				onClose={onLayerClose}
			/>
		);
	};
	return (
		<>
			<Conditional if={isDesktop}>
				<BookingFlowHeader headerRef={bookingHeaderRef} />
			</Conditional>
			<PageWrapper
				isMb={mbName}
				isExperiment={isExperiment}
				isDesktop={isDesktop}
			>
				<BookingWrapper
					isExperiment={isExperiment}
					isDesktop={isDesktop}
					ctaEnabled={ctaEnabled}
				>
					{getCalendarMarkup()}
					{getTimeSelectorMarkup()}
					{getPaxSelectionMarkup()}
					{getSeatmapSelectionMarkup()}
					<Conditional
						if={!PlatformUtils.isDesktop() && selectedTourId}
					>
						<ButtonWrapper
							$isDesktop={isDesktop}
							$ctaEnabled={ctaEnabled}
							$maxWidth={isDesktop ? '24rem' : undefined}
						>
							<Button
								as='button'
								onClick={ctaClickHandler}
								primaryText={
									isDesktop
										? strings.BROADWAY_SELECT
												.BUTTON_GET_SEATS
										: strings.NEXT
								}
								size='medium'
								state={
									displayModal === 'loader'
										? 'loading'
										: 'default'
								}
								btnType='primary'
								variant='primary'
								data-qa-marker={'cta-get-seats'}
								data-qa-id={'cta-get-seats'}
							/>
						</ButtonWrapper>
					</Conditional>
				</BookingWrapper>

				<Conditional if={isDesktop}>
					<RenderOneOf
						positionalConditions={[isExperiment, !isExperiment]}
					>
						<Conditional
							if={
								!isTourAccordionDisabled &&
								activeAccordion.step ===
									BROADWAY_ACCORDION.TOUR &&
								activeAccordion.isOpen
							}
						>
							<BroadwaySvg
								selectedTourId={selectedTourId}
								selectedTourDate={selectedDate}
								pricing={pricing}
								slotClickHandler={slotClickHandler}
								hoveredTour={hoveredTour}
								setHoveredTour={setHoveredTour}
								allTours={sortedSlotsProps}
								tgid={id}
								svgData={experimentalSeatSvg as string}
							/>
						</Conditional>

						<BookingBoxWrapper>
							<BookingItineraryCard
								displayBorder
								disclaimerText={
									strings.BROADWAY_SELECT.BEST_SEAT_DISCLAIMER
								}
								disclaimerHeading={
									strings.BROADWAY_SELECT.BEST_AVAILABLE
								}
								id={id}
								ctaSection={
									<Button
										as='button'
										onClick={ctaClickHandler}
										primaryText={
											strings.BROADWAY_SELECT
												.BUTTON_GET_SEATS
										}
										size='medium'
										state={
											!ctaEnabled
												? 'disabled'
												: displayModal === 'loader'
												? 'loading'
												: 'default'
										}
										btnType='primary'
										variant='primary'
										data-qa-marker={'cta-get-seats'}
										data-qa-id={'cta-get-seats'}
									/>
								}
								editClickHandler={itineraryEditHandlers}
								isDesktop={isDesktop}
							/>
						</BookingBoxWrapper>
					</RenderOneOf>
				</Conditional>
				{displayModal && getModalMarkup()}
				<Conditional
					if={
						selectedTourId &&
						isExperiment &&
						PlatformUtils.isDesktop()
					}
				>
					<BroadwayBottombar
						booking={booking}
						pricing={pricing}
						lang={lang}
						ctaClickHandler={ctaClickHandler}
					/>
				</Conditional>
			</PageWrapper>
		</>
	);
};

const BroadwaySelectScreen = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(BroadwaySelectPage),
);

export default BroadwaySelectScreen;
