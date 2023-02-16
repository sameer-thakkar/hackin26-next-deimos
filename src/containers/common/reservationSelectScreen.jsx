/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import { getFontDetailsByLabel } from '@headout/aer';
import Image from 'next/image';

/* Utilities */
import { trackEvent, trackPageLoaded, trackPageView } from 'Utils/analytics';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import {
	getSelectedNumberFromMap,
	getSelectSlotDateTimeString,
} from 'Utils/bookingUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import {
	bookingFlowPush,
	getDefaultPaxType,
	getValidBroadwayPax,
} from 'Utils/bookingFlowUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';
import { read, remove } from 'Utils/sessionStoreUtil';
import { smoothScroll } from 'Utils/scrollUtils';
import {
	getRemValueForAllScreenSizes,
	getRemValuesForStyling,
} from 'Utils/stylingUtils';

/* Components */
import Accordion from 'Components/common/productPageRevamped/accordion';
import Calendar from 'Containers/common/calendar';
import TimeSelector from 'Components/mobile/timeSelector';
import BroadwaySeatmapSelector from 'Components/common/broadwaySeatmapSelector';
import SingleTypePaxSelector from 'Components/common/singleTypePaxSelector';
import PageLoader from 'Components/common/pageLoader';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import SlimModal from 'Components/desktop/genericSlimModal';
import GenericDrawer from 'Containers/mobile/genericDrawer';
import Conditional from 'Components/common/conditional';
import Timer from 'Components/common/timer';
import BookingDetailsBox from 'Components/common/bookingDetailsBox';

/* Constants */
import {
	BOOKING_FLOW_STAGE,
	BROADWAY_ACCORDION,
	BROADWAY_MAX_PAX,
	PAGE_TYPE,
	BROADWAY_TIMER_DEFAULT,
	RESERVATION_SESSION_STORAGE_KEY,
	ANALYTICS_FLOW_TYPE,
	CALENDAR_CONSTS,
} from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

/* Assets */
import colors from 'Static/typography/colors';
import loaderCouch from 'Static/svg/loader-couch.svg';
import {
	CalendarIcon,
	ChairIcon,
	ClockIcon,
	TicketIcon,
} from 'Assets/svg/bookingPage';
import { ChevronWithBoundingBox } from 'Assets/svg/productPage';

const AccordionHeading = styled.div`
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
					}rem 0 ${paddingBottom[minResolution]}rem;`;
				}
				style += `@media (min-width: ${minResolution}px){
					padding:${isFirst ? 0 : paddingTop[minResolution]}rem 0 ${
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
		margin: 0.8rem 0 0 2.8rem;
	}
`;

const PageWrapper = styled.div`
	display: flex;
	max-width: 1200px;
	justify-content: space-between;
	${({ isDesktop }) =>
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

const BookingWrapper = styled.div`
	width: ${({ isDesktop }) => (isDesktop ? `66%` : `100%`)};
	${({ isDesktop, ctaEnabled }) =>
		!isDesktop &&
		ctaEnabled &&
		getRemValuesForStyling({ 'margin-bottom': 92 })}
`;

const ButtonWrapper = styled.div`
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

const ModalCTASectionWrapper = styled.div`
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
	${({ isDesktop }) =>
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
	margin-bottom: ${({ isDesktop }) => (isDesktop ? '6rem' : '3.2rem')};
`;
const LoaderTextWrapper = styled.div`
	text-align: center;
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: ${({ isDesktop }) => (isDesktop ? '1rem' : '.8rem')};
	}
	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		margin-bottom: ${({ isDesktop }) => (isDesktop ? '2.5rem' : '2rem')};
	}
`;

const Button = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	${({ isDesktop }) =>
		getRemValuesForStyling(
			{
				'padding-top': 11,
				'padding-bottom': 13,
			},
			isDesktop,
		)}
	background-color:${({ isSecondary, disabled }) =>
		disabled
			? colors.GREY_DS.G5
			: isSecondary
			? colors.PURPS_LEVEL_10
			: colors.PURPS};
	color: ${({ isSecondary, disabled }) =>
		disabled ? colors.WHITE : isSecondary ? colors.PURPS : colors.WHITE};
	border-radius: 8px;
	width: 100%;
	${({ isHalfWidth }) => isHalfWidth && 'max-width:384px;'}
	margin-bottom: ${({ marginBottom }) => marginBottom}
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
}) => {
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
			variant => variant.id === selectedVariantId,
		)[0]?.name;
	};
	const isReservationExpired = (tourId, variantId) => {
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
	const isSameBookingDetails = (tourId, variantId, pax) => {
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
			}).then(errStatus => {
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
	const getDOMRefFromStage = stage => {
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

	const getDropdownName = step => {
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

	const handleAccordionToggle = (currentStep, isAccordionOpen) => {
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
				currentStep: { step: BROADWAY_ACCORDION.TOUR, isOpen: true },
			}}
			isBroadway
			isDesktop={isDesktop}
			isLast
			customIcon={<ChevronWithBoundingBox />}
		>
			<BroadwaySeatmapSelector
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
			case 'loader':
				modalContent = (
					<LoaderModalWrapper>
						<LoaderImageWrapper isDesktop={isDesktop}>
							<Image
								alt=''
								src={loaderCouch}
								width={isDesktop ? 240 : 280}
								height={isDesktop ? 240 : 280}
							/>
						</LoaderImageWrapper>
						<LoaderTextWrapper isDesktop={isDesktop}>
							<h3>{strings.BROADWAY_SELECT.LOADER_HEADING}</h3>
							<p>{strings.BROADWAY_SELECT.LOADER_TEXT}</p>
						</LoaderTextWrapper>
					</LoaderModalWrapper>
				);
				break;
			case 'confirmation':
				ctaContent = (
					<>
						<ModalCTASectionWrapper gap='0rem'>
							<ModalCTAButtonWrapper isDesktop={isDesktop}>
								<Button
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
							<ModalCTAButtonWrapper isDesktop={isDesktop}>
								<Button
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
													'Drawer Type': prevModal,
												});
											return 'release';
										});
									}}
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
						]?.seats.map(({ row, seatNumbers }) =>
							seatNumbers.map(seatNum => ` ${row}${seatNum}`),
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
								isDesktop={isDesktop}
							>
								{strings.BROADWAY_SELECT.TIMEOUT_CTA_TEXT}
							</Button>
						</ModalCTAWrapper>
					</ModalCTASectionWrapper>
				);
				modalContent = (
					<>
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
								isDesktop={isDesktop}
							>
								{strings.BROADWAY_SELECT.SOLDOUT_CTA_TEXT}
							</Button>
						</ModalCTAWrapper>
					</ModalCTASectionWrapper>
				);
				modalContent = (
					<>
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
					displayModal === 'confirmation' ||
					displayModal === 'release' ? (
						<Timer
							expiryTime={
								new Date(
									savedSessions?.[id][
										selectedVariantId
									]?.reserveSessionExpiry,
								)
							}
							duration={BROADWAY_TIMER_DEFAULT}
							text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
							onTimeOver={() => {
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
			<GenericDrawer
				content={
					<>
						{displayModal === 'confirmation' ||
						displayModal === 'release' ? (
							<Timer
								expiryTime={
									new Date(
										savedSessions[id][
											selectedVariantId
										].reserveSessionExpiry,
									)
								}
								duration={BROADWAY_TIMER_DEFAULT}
								text={
									strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT
								}
								onTimeOver={() => {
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
