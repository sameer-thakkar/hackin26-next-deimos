
import React from 'react';
import { connect } from 'react-redux';
import Image from 'next/image';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Calendar from 'Containers/common/calendar';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import GenericDrawer from 'Containers/mobile/genericDrawer';

import Accordion from 'Components/common/accordion';
import BookingDetailsBox from 'Components/common/bookingDetailsBox';
import BroadwaySeatmapSelector from 'Components/common/broadwaySeatmapSelector';
import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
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

import { trackEvent, trackPageLoaded, trackPageView } from 'Utils/analytics';
import {
	bookingFlowPush,
	getDefaultPaxType,
	getValidBroadwayPax,
} from 'Utils/bookingFlowUtils';
import {
	getSelectedNumberFromMap,
	getSelectSlotDateTimeString,
} from 'Utils/bookingUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { smoothScroll } from 'Utils/scrollUtils';
import { read, remove } from 'Utils/sessionStoreUtil';
import {
	getRemValueForAllScreenSizes,
	getRemValuesForStyling,
} from 'Utils/stylingUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	BROADWAY_ACCORDION,
	BROADWAY_MAX_PAX,
	BROADWAY_TIMER_DEFAULT,
	CALENDAR_CONSTS,
	PAGE_TYPE,
	RESERVATION_SESSION_STORAGE_KEY,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import loaderCouch from 'Static/svg/loader-couch.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const AccordionHeading = styled.div<{ isDesktop: boolean; isFirst: boolean }>`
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
	h2 {
		display: flex !important;
		align-items: center;
		span {
			color: ${({
				// @ts-expect-error TS(2339): Property 'isDisabled' does not exist on type 'Pick... Remove this comment to see the full error message
				isDisabled,
			}) => (isDisabled ? colors.GREY_DS.G4a : colors.GREY_DS.G3)};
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
		margin: 0.8rem 0 0 2.8rem;
	}
`;

const PageWrapper = styled.div`
	display: flex;
	max-width: 1200px;
	justify-content: space-between;
	${({
		// @ts-expect-error TS(2339): Property 'isDesktop' does not exist on type 'Pick<... Remove this comment to see the full error message
		isDesktop,
	}) =>
		isDesktop
			? `
			margin: 40px auto;
			@media screen and (max-width: 1248px) {
				padding: 0 2.4rem;
			}`
			: `margin: 32px auto 0;`}
`;

const BookingBoxWrapper = styled.div`
	width: 32%;
`;

const BookingWrapper = styled.div<{ isDesktop: boolean; ctaEnabled: boolean }>`
	width: ${({ isDesktop }) => (isDesktop ? `66%` : `100%`)};
	${({ isDesktop, ctaEnabled }) =>
		!isDesktop &&
		ctaEnabled &&
		getRemValuesForStyling({ 'margin-bottom': 92 })}
`;

const ButtonWrapper = styled.div<{ isDesktop: boolean; ctaEnabled: boolean }>`
	margin-top: 3.2rem;
	${({ isDesktop }) =>
		!isDesktop
			? `${getRemValuesForStyling({
					'margin-top': 16,
					'margin-bottom': 12,
					'margin-left': 24,
					'margin-right': 24,
			  })}`
			: ``}
	${({ ctaEnabled, isDesktop }) =>
		ctaEnabled && !isDesktop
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
	gap: ${({ gap }) => gap ?? '1rem'};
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

const ModalCTAWrapper = styled.div`
	&:only-child {
		width: 100%;
		max-width: none;
	}
`;

const ModalCTAButtonWrapper = styled.div`
	width: 100%;
`;

const ReleaseModalWrapper = styled.div`
	${({
		// @ts-expect-error TS(2339): Property 'isDesktop' does not exist on type 'Pick<... Remove this comment to see the full error message
		isDesktop,
	}) =>
		!isDesktop
			? `
	padding:2.4rem;
	h3{
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		padding-bottom:.8rem;
		margin-bottom:2.4rem;
		border-bottom:1px solid #e2e2e2;
	}
	p{
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		margin-bottom:1.6rem;
	}
	`
			: `${getRemValuesForStyling(
					{ padding: 24, 'margin-bottom': 24 },
					isDesktop,
			  )}`}
`;

const LoaderModalWrapper = styled.div`
	padding: 4rem;
`;

const LoaderImageWrapper = styled.div`
	display: flex;
	justify-content: center;
	margin-bottom: ${({
		// @ts-expect-error TS(2339): Property 'isDesktop' does not exist on type 'Pick<... Remove this comment to see the full error message
		isDesktop,
	}) => (isDesktop ? '6rem' : '3.2rem')};
`;
const LoaderTextWrapper = styled.div`
	text-align: center;
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: ${({
			// @ts-expect-error TS(2339): Property 'isDesktop' does not exist on type 'Pick<... Remove this comment to see the full error message
			isDesktop,
		}) => (isDesktop ? '1rem' : '.8rem')};
	}
	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		margin-bottom: ${({
			// @ts-expect-error TS(2339): Property 'isDesktop' does not exist on type 'Pick<... Remove this comment to see the full error message
			isDesktop,
		}) => (isDesktop ? '2.5rem' : '2rem')};
	}
`;

const Button = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	${({
		// @ts-expect-error TS(2339): Property 'isDesktop' does not exist on type 'Pick<... Remove this comment to see the full error message
		isDesktop,
	}) =>
		getRemValuesForStyling(
			{
				'padding-top': 11,
				'padding-bottom': 13,
			},
			isDesktop,
		)}
	background-color:${({
		// @ts-expect-error TS(2339): Property 'isSecondary' does not exist on type 'Pic... Remove this comment to see the full error message
		isSecondary,
		disabled,
	}) =>
		disabled
			? colors.GREY_DS.G5
			: isSecondary
			? colors.PURPS_LEVEL[10]
			: colors.PURPS};
	color: ${({
		// @ts-expect-error TS(2339): Property 'isSecondary' does not exist on type 'Pic... Remove this comment to see the full error message
		isSecondary,
		disabled,
	}) =>
		disabled ? colors.WHITE : isSecondary ? colors.PURPS : colors.WHITE};
	border-radius: 8px;
	width: 100%;
	${({
		// @ts-expect-error TS(2339): Property 'isHalfWidth' does not exist on type 'Pic... Remove this comment to see the full error message
		isHalfWidth,
	}) => isHalfWidth && 'max-width:384px;'}
	margin-bottom: ${({
		// @ts-expect-error TS(2339): Property 'marginBottom' does not exist on type 'Pi... Remove this comment to see the full error message
		marginBottom,
	}) => marginBottom}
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
	onFetchReserveSessionKey,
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
	const [activeAccordion, setActiveAccordion] = React.useState(
		getStartingAccordion(),
	);
	const [pageLoaded, setPageLoaded] = React.useState(false);
	const [pageViewed, setPageViewed] = React.useState(false);
	const [ctaEnabled, setCtaEnabled] = React.useState(false);
	const [displayModal, setDisplayModal] = React.useState(false);
	const bookingHeaderRef = React.createRef();
	const calendarRef = React.createRef();
	const timeSelectorRef = React.createRef();
	const paxSelectorRef = React.createRef();
	const seatmapSelectorRef = React.createRef();
	const flowType = ANALYTICS_FLOW_TYPE.LOFI_SEATMAP;
	const mbName = domainConfig.name === 'Headout' ? null : domainConfig.name;
	if (!pageViewed) {
		setPageViewed(true);
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
		});
	}
	React.useEffect(() => {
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
	React.useEffect(() => {
		displayModal !== false &&
			trackEvent({
				eventName: 'Select Page Drawer Opened',
				'Drawer Type': displayModal,
			});
	}, [displayModal]);
	if (!booking || !pricing || isPriceFetchInProgress) return <PageLoader />;
	const getTimeSlots = () => {
		return Object.keys(
			selectedDate ? pricing.inventoryMapByDateTime[selectedDate] : [],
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
			Label: 'Confirm',
		});
		// @ts-expect-error TS(2345): Argument of type '(prevModal: boolean) => string' ... Remove this comment to see the full error message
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
			onFetchReserveSessionKey({
				id,
				selectedDate,
				selectedTime,
				selectedPax: pax,
				selectedVariantId,
				selectedTourId,
			}).then((errStatus: any) => {
				// @ts-expect-error TS(2345): Argument of type '(prevModal: boolean) => "confirm... Remove this comment to see the full error message
				setDisplayModal(prevModal => {
					prevModal !== false &&
						trackEvent({
							eventName: 'Select Page Drawer Closed',
							'Drawer Type': prevModal,
						});
					return errStatus === undefined ? 'confirmation' : 'soldout';
				});
			});
		} else {
			// @ts-expect-error TS(2345): Argument of type '(prevModal: boolean) => string' ... Remove this comment to see the full error message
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
		onTourChange({ id, tourId: null, defaultSelection: true });
		onVariantChange({
			id,
			variantId: null,
			defaultSelection: true,
		});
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
			setTimeout(() => {
				smoothScroll(domRef, 200, () => {}, null, false, 80);
			}, 200);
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
									product,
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
			header={
				<AccordionHeading
					isDisabled={isTourAccordionDisabled}
					// @ts-expect-error TS(2769): No overload matches this call.
					ref={seatmapSelectorRef}
					isLast={true}
					isDesktop={isDesktop}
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
			customIcon={<ChevronWithBoundingBox />}
		>
			<BroadwaySeatmapSelector
				// @ts-expect-error TS(2322): Type '{ id: any; availableSeatsMap: any; variantSe... Remove this comment to see the full error message
				id={id}
				availableSeatsMap={availableSeatsMap}
				variantSelected={setCtaEnabled}
				hideUnavailableVariants
				isDesktop={isDesktop}
			/>
		</Accordion>
	);
	const getModalMarkup = () => {
		if (!displayModal) return null;
		const savedSessions = JSON.parse(read('reservationSessions'));
		let modalContent = null,
			ctaContent = null;
		switch (displayModal) {
			// @ts-expect-error TS(2678): Type '"loader"' is not comparable to type 'true'.
			case 'loader':
				modalContent = (
					<LoaderModalWrapper>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<LoaderImageWrapper isDesktop={isDesktop}>
							<Image
								alt=''
								// @ts-expect-error TS(2322): Type 'FC<SVGProps<SVGSVGElement>>' is not assignab... Remove this comment to see the full error message
								src={loaderCouch}
								width={isDesktop ? 240 : 280}
								height={isDesktop ? 240 : 280}
							/>
						</LoaderImageWrapper>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<LoaderTextWrapper isDesktop={isDesktop}>
							<h3>{strings.BROADWAY_SELECT.LOADER_HEADING}</h3>
							<p>{strings.BROADWAY_SELECT.LOADER_TEXT}</p>
						</LoaderTextWrapper>
					</LoaderModalWrapper>
				);
				break;
			// @ts-expect-error TS(2678): Type '"confirmation"' is not comparable to type 't... Remove this comment to see the full error message
			case 'confirmation':
				ctaContent = (
					<>
						<ModalCTASectionWrapper gap='0rem'>
							{/* @ts-expect-error TS(2769): No overload matches this call. */}
							<ModalCTAButtonWrapper isDesktop={isDesktop}>
								<Button
									// @ts-expect-error TS(2769): No overload matches this call.
									marginBottom='1.2rem'
									onClick={() => {
										trackEvent({
											eventName:
												'Select Page CTA Clicked',
											Label: 'Confirm',
											'Drawer Type': 'confirmation',
										});
										navigateToCheckout();
									}}
									isDesktop={isDesktop}
								>
									{
										strings.BROADWAY_SELECT
											.BUTTON_PROCEED_TO_PAYMENT
									}
								</Button>
							</ModalCTAButtonWrapper>
							{/* @ts-expect-error TS(2769): No overload matches this call. */}
							<ModalCTAButtonWrapper isDesktop={isDesktop}>
								<Button
									onClick={() => {
										trackEvent({
											eventName:
												'Select Page CTA Clicked',
											Label: 'Cancel',
											'Drawer Type': 'confirmation',
										});
										// @ts-expect-error TS(2345): Argument of type '(prevModal: boolean) => string' ... Remove this comment to see the full error message
										setDisplayModal(prevModal => {
											prevModal !== false &&
												trackEvent({
													eventName:
														'Select Page Drawer Closed',
													'Drawer Type': prevModal,
												});
											return 'release';
										});
									}}
									// @ts-expect-error TS(2769): No overload matches this call.
									isDesktop={isDesktop}
									isSecondary
								>
									{strings.BROADWAY_SELECT.BUTTON_CANCEL}
								</Button>
							</ModalCTAButtonWrapper>
						</ModalCTASectionWrapper>
					</>
				);
				modalContent = (
					<BookingDetailsBox
						ctaSection={isDesktop ? ctaContent : null}
						displaySeats={false}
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
						addPadding
						isDesktop={isDesktop}
					></BookingDetailsBox>
				);

				break;
			// @ts-expect-error TS(2678): Type '"timeout"' is not comparable to type 'true'.
			case 'timeout':
				ctaContent = (
					<ModalCTASectionWrapper isDesktop={isDesktop} addPadding>
						<ModalCTAWrapper>
							<Button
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
									resetUserSelection();
								}}
								// @ts-expect-error TS(2769): No overload matches this call.
								isDesktop={isDesktop}
							>
								{strings.BROADWAY_SELECT.TIMEOUT_CTA_TEXT}
							</Button>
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
			// @ts-expect-error TS(2678): Type '"release"' is not comparable to type 'true'.
			case 'release':
				ctaContent = (
					<ModalCTASectionWrapper isDesktop={isDesktop} addPadding>
						<ModalCTAWrapper>
							<Button
								onClick={() => {
									trackEvent({
										eventName: 'Select Page CTA Clicked',
										Label: 'Keep',
										'Drawer Type': 'release',
									});
									// @ts-expect-error TS(2345): Argument of type '(prevModal: boolean) => string' ... Remove this comment to see the full error message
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
								// @ts-expect-error TS(2769): No overload matches this call.
								isDesktop={isDesktop}
								isSecondary
							>
								{
									strings.BROADWAY_SELECT
										.RELEASE_SEATS_DENY_CTA_TEXT
								}
							</Button>
						</ModalCTAWrapper>
						<ModalCTAWrapper>
							<Button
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
								// @ts-expect-error TS(2769): No overload matches this call.
								isDesktop={isDesktop}
							>
								{
									strings.BROADWAY_SELECT
										.RELEASE_SEATS_CONFIRM_CTA_TEXT
								}
							</Button>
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
			// @ts-expect-error TS(2678): Type '"soldout"' is not comparable to type 'true'.
			case 'soldout':
				ctaContent = (
					<ModalCTASectionWrapper isDesktop={isDesktop} addPadding>
						<ModalCTAWrapper>
							<Button
								onClick={() => {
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
									resetUserSelection();
								}}
								// @ts-expect-error TS(2769): No overload matches this call.
								isDesktop={isDesktop}
							>
								{strings.BROADWAY_SELECT.SOLDOUT_CTA_TEXT}
							</Button>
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
		return isDesktop ? (
			<SlimModal
				alertComponent={
					// @ts-expect-error TS(2367): This condition will always return 'false' since th... Remove this comment to see the full error message
					displayModal === 'confirmation' ||
					// @ts-expect-error TS(2367): This condition will always return 'false' since th... Remove this comment to see the full error message
					displayModal === 'release' ? (
						<Timer
							expiryTime={
								new Date(
									savedSessions?.[id][
										selectedVariantId
									]?.reserveSessionExpiry,
								)
							}
							// @ts-expect-error TS(2322): Type '{ expiryTime: Date; duration: number; text: ... Remove this comment to see the full error message
							duration={BROADWAY_TIMER_DEFAULT}
							text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
							onTimeOver={() => {
								// @ts-expect-error TS(2345): Argument of type '(prevModal: boolean) => string' ... Remove this comment to see the full error message
								setDisplayModal(prevModal => {
									prevModal !== false &&
										trackEvent({
											eventName:
												'Select Page Drawer Closed',
											'Drawer Type': prevModal,
										});
									return 'timeout';
								});
							}}
							isDesktop={isDesktop}
							isModal
						/>
					) : null
				}
				// @ts-expect-error TS(2322): Type '() => void' is not assignable to type 'null ... Remove this comment to see the full error message
				onDismiss={() =>
					setDisplayModal(prevModal => {
						prevModal !== false &&
							trackEvent({
								eventName: 'Select Page Drawer Closed',
								'Drawer Type': prevModal,
							});
						return false;
					})
				}
			>
				{modalContent}
			</SlimModal>
		) : (
			// @ts-expect-error TS(2739): Type '{ content: Element; cta: Element | null; ana... Remove this comment to see the full error message
			<GenericDrawer
				content={
					<>
						{/* @ts-expect-error TS(2367): This condition will always return 'false' since th... Remove this comment to see the full error message */}
						{displayModal === 'confirmation' ||
						// @ts-expect-error TS(2367): This condition will always return 'false' since th... Remove this comment to see the full error message
						displayModal === 'release' ? (
							<Timer
								expiryTime={
									new Date(
										savedSessions[id][
											selectedVariantId
										].reserveSessionExpiry,
									)
								}
								// @ts-expect-error TS(2322): Type '{ expiryTime: Date; duration: number; text: ... Remove this comment to see the full error message
								duration={BROADWAY_TIMER_DEFAULT}
								text={
									strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT
								}
								onTimeOver={() => {
									// @ts-expect-error TS(2345): Argument of type '(prevModal: boolean) => string' ... Remove this comment to see the full error message
									setDisplayModal(prevModal => {
										prevModal !== false &&
											trackEvent({
												eventName:
													'Select Page Drawer Closed',
												'Drawer Type': prevModal,
											});
										return 'timeout';
									});
								}}
								isDesktop={isDesktop}
								isModal
							/>
						) : null}
						{modalContent}
					</>
				}
				cta={ctaContent}
				analytics={{
					flowType: ANALYTICS_FLOW_TYPE.LOFI_SEATMAP,
					tgid: product.id,
					type: 'Broadway Confirm Selection Drawer',
					[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
				}}
			></GenericDrawer>
		);
	};
	return (
		<>
			<Conditional if={isDesktop}>
				<BookingFlowHeader headerRef={bookingHeaderRef} />
			</Conditional>
			{/* @ts-expect-error TS(2769): No overload matches this call. */}
			<PageWrapper isDesktop={isDesktop}>
				<BookingWrapper isDesktop={isDesktop} ctaEnabled={ctaEnabled}>
					{getCalendarMarkup()}
					{getTimeSelectorMarkup()}
					{getPaxSelectionMarkup()}
					{getSeatmapSelectionMarkup()}
					<ButtonWrapper
						isDesktop={isDesktop}
						ctaEnabled={ctaEnabled}
					>
						<Button
							disabled={!ctaEnabled}
							onClick={ctaClickHandler}
							// @ts-expect-error TS(2769): No overload matches this call.
							isHalfWidth={isDesktop}
						>
							{isDesktop
								? strings.BROADWAY_SELECT.BUTTON_GET_SEATS
								: strings.NEXT}
						</Button>
					</ButtonWrapper>
				</BookingWrapper>

				<Conditional if={isDesktop}>
					<BookingBoxWrapper>
						<BookingDetailsBox
							ctaSection={
								<Button
									disabled={!ctaEnabled}
									onClick={ctaClickHandler}
								>
									{strings.BROADWAY_SELECT.BUTTON_GET_SEATS}
								</Button>
							}
							disclaimerText={
								strings.BROADWAY_SELECT.BEST_SEAT_DISCLAIMER
							}
							disclaimerHeading={
								strings.BROADWAY_SELECT.BEST_AVAILABLE
							}
							disclaimerTick
							displayBorder
							editClickHandler={[
								() => {
									trackEvent({
										eventName:
											'Itinerary Card Edit Button Clicked',
										Type: BROADWAY_ACCORDION.DATE,
									});
									stageChangeHandler(
										{
											step: BROADWAY_ACCORDION.DATE,
											isOpen: true,
										},
										false,
										true,
									);
								},
								() => {
									trackEvent({
										eventName:
											'Itinerary Card Edit Button Clicked',
										Type: BROADWAY_ACCORDION.TIME,
									});
									stageChangeHandler(
										{
											step: BROADWAY_ACCORDION.TIME,
											isOpen: true,
										},
										false,
										true,
									);
								},
								() => {
									trackEvent({
										eventName:
											'Itinerary Card Edit Button Clicked',
										Type: BROADWAY_ACCORDION.PAX,
									});
									stageChangeHandler(
										{
											step: BROADWAY_ACCORDION.PAX,
											isOpen: true,
										},
										false,
										true,
									);
								},
								() => {
									trackEvent({
										eventName:
											'Itinerary Card Edit Button Clicked',
										Type: BROADWAY_ACCORDION.TOUR,
									});
									stageChangeHandler(
										{
											step: BROADWAY_ACCORDION.TOUR,
											isOpen: true,
										},
										false,
										true,
									);
								},
							]}
							isDesktop
						></BookingDetailsBox>
					</BookingBoxWrapper>
				</Conditional>

				{displayModal && getModalMarkup()}
			</PageWrapper>
		</>
	);
};

const BroadwaySelectScreen = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(BroadwaySelectPage),
);

export default BroadwaySelectScreen;
