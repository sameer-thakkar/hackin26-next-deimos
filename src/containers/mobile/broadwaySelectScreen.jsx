/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import { getFontDetailsByLabel } from '@headout/aer';
import { CloseMin } from 'Assets/svg/selectScreen';

/* Utilities */
import {
	trackBookingFlowCTAClick,
	trackEvent,
	trackPageLoaded,
	trackPageView,
} from 'Utils/analytics';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import {
	bookingFlowPush,
	getDefaultPaxType,
	getValidBroadwayPax,
} from 'Utils/bookingFlowUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';
import {
	getSelectedNumberFromMap,
	getSlotDescription,
} from 'Utils/bookingUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { smoothScroll } from 'Utils/scrollUtils';

/* Components */
import Accordion from 'Components/common/productPageRevamped/accordion';
import Calendar from 'Containers/common/calendar';
import TimeSelector from 'Components/mobile/timeSelector';
import BroadwaySeatmapSelector from 'Components/common/broadwaySeatmapSelector';
import SingleTypePaxSelector from 'Components/common/singleTypePaxSelector';
import PageLoader from 'Components/common/pageLoader';
import Button from 'Components/common/button';
import GenericDrawer from './genericDrawer';

/* Constants */
import {
	BOOKING_FLOW_STAGE,
	BROADWAY_ACCORDION,
	BROADWAY_MAX_PAX,
	BOOKING_HEADER_HEIGHT_IN_REM,
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Assets */
import {
	CalendarIcon,
	ChairIcon,
	ClockIcon,
	PlaysIcon,
	UserIcon,
	TickIcon,
} from 'Assets/svg/bookingPage';
import { EN } from 'Static/labels/english';
import TYPE_LABELS from 'Static/typography/labels';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import Conditional from 'Components/common/conditional';

const AccordionHeading = styled.h2`
	padding: ${({ isFirst }) => (isFirst ? '3.2rem 0 2.4rem' : '2.4rem 0')};
	color: ${({ isDisabled }) => (isDisabled ? `#9f9f9f;` : `#666666;`)}
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	.selection {
		color: #444444;
		margin-top: 0.8rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const CTAWrapper = styled.div`
	padding: 1.6rem 2.4rem;
	background-color: #fff;
	${({ disabled }) =>
		disabled
			? ``
			: `position:fixed;bottom:0;width:100%;box-shadow:0px -2px 12px rgba(84, 84, 84, 0.1);`}
`;

const CTAContainer = styled.div`
	min-height: 7.4rem;
`;

const BookingBox = styled.div`
	padding: 2.4rem;
	display: flex;
	flex-direction: column;
	.close-button {
		position: absolute;
		right: 0;
		padding-right: 2.4rem;
	}
`;

const BookingBoxHeading = styled.h3`
	border-bottom: 1px solid #e2e2e2;
	padding-bottom: 1.2rem;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
`;

const BookingBoxDetails = styled.div`
	display: flex;
	flex-direction: column;
	padding: 2.4rem 0 0;
`;

const BoxDetail = styled.div`
	display: flex;
	margin-bottom: 1.6rem;
	p {
		margin-left: 1rem;
		${({ bold, small }) =>
			bold
				? getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)
				: small
				? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)
				: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
	}
`;
const BookingBoxDisclaimer = styled.div`
	padding: 1.6rem;
	background-color: #f8f8f8;
	border-radius: 1.2rem;
`;
const DrawerCTAContainer = styled.div`
	display: flex;
	justify-content: space-around;
	.secondary-button {
		background-color: #ffe5f2;
		color: #ff007a;
	}
	.no-shadow {
		box-shadow: none;
	}
`;
const CalendarWrapper = styled.div`
	width: 100%;
	display: flex;
	justify-content: center;
`;
const PageWrapper = styled.div`
	.time-selector-wrapper {
		// padding: 0 1.2rem 2.8rem;
	}
`;

const BroadwaySelectPage = ({
	id,
	pricing,
	booking,
	seatSVG,
	availableSeatsMap,
	onTimeChange,
	onStageChange,
	onTourChange,
	onSlotChange,
	onVariantChange,
	onPeopleChange,
	isPriceFetchInProgress,
	params,
	product,
	domainConfig,
}) => {
	const [pageLoaded, setPageLoaded] = React.useState(false);
	const [pageViewed, setPageViewed] = React.useState(false);
	const [ctaEnabled, setCtaEnabled] = React.useState(false);
	const [drawerVisible, setDrawerVisible] = React.useState(false);
	const {
		selectedDate,
		selectedTime,
		selectionMap,
		selectedTourId,
		selectedVariantId,
	} = booking;
	const { name: productName } = product;
	const flowType = BOOKING_FLOW_TYPE.BROADWAY;
	if (!pageViewed) {
		setPageViewed(true);
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
		});
	}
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
	const { lang } = params;
	const { seatingChartUpload } = pricing;
	const calendarRef = React.createRef();
	const timeSelectorRef = React.createRef();
	const paxSelectorRef = React.createRef();
	const seatmapSelectorRef = React.createRef();
	const mbName = domainConfig.name === 'Headout' ? null : domainConfig.name;
	const offsetTop =
		BOOKING_HEADER_HEIGHT_IN_REM.MOBILE *
		parseFloat(getComputedStyle(document.documentElement).fontSize);
	const getTextForSelectedSection = () => {
		switch (activeAccordion.step) {
			case BROADWAY_ACCORDION.DATE:
				return EN.BROADWAY_SELECT.HEADERS.DATE_SELECTION_HEADER;
			case BROADWAY_ACCORDION.TIME:
				return EN.BROADWAY_SELECT.HEADERS.TIME_SELECTION_HEADER;
			case BROADWAY_ACCORDION.PAX:
				return EN.BROADWAY_SELECT.HEADERS.PAX_SELECTION_HEADER;
			case BROADWAY_ACCORDION.TOUR:
				return EN.BROADWAY_SELECT.HEADERS.SEAT_SELECTION_HEADER;
		}
	};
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
		trackEvent({
			event: 'Broadway Select Page Dropdown Clicked',
			'Tour Group ID': Number(product.id),
			Action: activeAccordion.isOpen ? 'Expand' : 'Contract',
			Section: getTextForSelectedSection(),
		});
		let scrollToElement = calendarRef.current;
		switch (activeAccordion.step) {
			case BROADWAY_ACCORDION.DATE:
				scrollToElement = calendarRef.current;
				break;
			case BROADWAY_ACCORDION.TIME:
				scrollToElement = timeSelectorRef.current;
				break;
			case BROADWAY_ACCORDION.PAX:
				scrollToElement = paxSelectorRef.current;
				break;
			case BROADWAY_ACCORDION.TOUR:
				scrollToElement = seatmapSelectorRef.current;
				break;
		}
		setTimeout(() =>
			smoothScroll(
				window.scrollY +
					scrollToElement.getBoundingClientRect().top -
					offsetTop,
			),
		);
	}, [activeAccordion]);
	if (!booking || !pricing || isPriceFetchInProgress) return <PageLoader />;
	const getTimeSlots = () =>
		Object.keys(
			selectedDate ? pricing.inventoryMapByDateTime[selectedDate] : [],
		);
	const allTimeSlots = getTimeSlots();
	const getVariantName = () => {
		return product.variants.filter(
			variant => variant.id === selectedVariantId,
		)[0]?.name;
	};
	const ctaClickHandlerNext = () => {
		setDrawerVisible(true);
		trackBookingFlowCTAClick({
			label: EN.NEXT,
			tgid: id,
			drawerType: 'Broadway Confirm Selection Drawer',
			flowType: ANALYTICS_FLOW_TYPE.BROADWAY,
		});
	};
	const ctaClickHandlerReject = () => {
		setDrawerVisible(false);
	};
	const ctaClickHandlerConfirm = () => {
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

	const stageChangeHandler = nextStage => {
		setActiveAccordion(nextStage);
		switch (nextStage.step) {
			case BROADWAY_ACCORDION.TIME:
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
	};
	const handleAccordionToggle = (currentStep, isAccordionOpen) => {
		setActiveAccordion({
			step: currentStep,
			isOpen: isAccordionOpen,
		});
	};
	const getCalendarMarkup = () => (
		<Accordion
			header={
				<AccordionHeading ref={calendarRef} isFirst={true}>
					{strings.BROADWAY_SELECT.HEADERS.DATE_SELECTION_HEADER}
					<Conditional
						if={
							selectedDate &&
							(activeAccordion.step !== BROADWAY_ACCORDION.DATE ||
								(activeAccordion.step ===
									BROADWAY_ACCORDION.DATE &&
									!activeAccordion.isOpen))
						}
					>
						<p className='selection'>
							{getSlotDescription(
								booking,
								pricing,
								product,
								'EN',
								false,
							)}
						</p>
					</Conditional>
				</AccordionHeading>
			}
			clickableRegion='header'
			addHeaderPadding={false}
			isBroadway={true}
			isAccordionPanelOpen={
				activeAccordion.step === BROADWAY_ACCORDION.DATE
			}
			openHandler={{
				handleSelection: handleAccordionToggle,
				currentStep: BROADWAY_ACCORDION.DATE,
			}}
		>
			<CalendarWrapper>
				<Calendar
					id={id}
					isSvg
					useGetTicketsClicked={false}
					isGetTicketsClicked
					isStaticPositioned={true}
					allowPageScroll={true}
					isBroadway={true}
					broadwayClick={{
						handleDateSelection: stageChangeHandler,
						nextStep: {
							step: BROADWAY_ACCORDION.TIME,
							isOpen: true,
						},
					}}
					onPeopleChange={onPeopleChange}
				/>
			</CalendarWrapper>
		</Accordion>
	);
	const getTimeSelectorMarkup = () => (
		<Accordion
			header={
				<AccordionHeading ref={timeSelectorRef}>
					{strings.BROADWAY_SELECT.HEADERS.TIME_SELECTION_HEADER}
					<Conditional
						if={
							selectedTime &&
							(activeAccordion.step !== BROADWAY_ACCORDION.TIME ||
								(activeAccordion.step ===
									BROADWAY_ACCORDION.TIME &&
									!activeAccordion.isOpen))
						}
					>
						<p className='selection'>
							{getHumanReadableTime(selectedTime)}
						</p>
					</Conditional>
				</AccordionHeading>
			}
			clickableRegion='header'
			addHeaderPadding={false}
			isAccordionPanelOpen={
				activeAccordion.step === BROADWAY_ACCORDION.TIME
			}
			isBroadway={true}
			isDisabled={isTimeAccordionDisabled}
			openHandler={{
				handleSelection: handleAccordionToggle,
				currentStep: BROADWAY_ACCORDION.TIME,
			}}
		>
			<TimeSelector
				id={id}
				onTimeSlotChange={onTimeChange}
				timeSlots={allTimeSlots}
				date={selectedDate}
				filteredTime={selectedTime}
				useBroadwayFlowStyling={true}
				broadwayClick={{
					handleDateSelection: stageChangeHandler,
					nextStep: { step: BROADWAY_ACCORDION.PAX, isOpen: true },
				}}
				isDesktop={false}
			/>
		</Accordion>
	);
	const getPaxSelectionMarkup = () => (
		<Accordion
			header={
				<AccordionHeading ref={paxSelectorRef}>
					{strings.BROADWAY_SELECT.HEADERS.PAX_SELECTION_HEADER}
					<Conditional
						if={
							activeAccordion.step !== BROADWAY_ACCORDION.PAX ||
							(activeAccordion.step === BROADWAY_ACCORDION.PAX &&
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
				</AccordionHeading>
			}
			clickableRegion='header'
			addHeaderPadding={false}
			isAccordionPanelOpen={
				activeAccordion.step === BROADWAY_ACCORDION.PAX
			}
			isBroadway={true}
			isDisabled={isPaxAccordionDisabled}
			openHandler={{
				handleSelection: handleAccordionToggle,
				currentStep: BROADWAY_ACCORDION.PAX,
			}}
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
			/>
		</Accordion>
	);
	const getSeatmapSelectionMarkup = () => (
		<Accordion
			header={
				<AccordionHeading ref={seatmapSelectorRef}>
					{strings.BROADWAY_SELECT.HEADERS.SEAT_SELECTION_HEADER}
					<Conditional
						if={
							activeAccordion.step !== BROADWAY_ACCORDION.TOUR ||
							(activeAccordion.step === BROADWAY_ACCORDION.TOUR &&
								!activeAccordion.isOpen)
						}
					>
						<p className='selection'>{getVariantName()}</p>
					</Conditional>
				</AccordionHeading>
			}
			clickableRegion='header'
			addHeaderPadding={false}
			isAccordionPanelOpen={
				activeAccordion.step === BROADWAY_ACCORDION.TOUR
			}
			isBroadway={true}
			isDisabled={isTourAccordionDisabled}
			openHandler={{
				handleSelection: handleAccordionToggle,
				currentStep: BROADWAY_ACCORDION.TOUR,
			}}
		>
			<BroadwaySeatmapSelector
				id={id}
				availableSeatsMap={availableSeatsMap}
				variantSelected={setCtaEnabled}
				hideUnavailableVariants={true}
			/>
		</Accordion>
	);
	const getDrawerContent = () => {
		return (
			<BookingBox>
				<span className='close-button'>
					<CloseMin onClick={ctaClickHandlerReject} />
				</span>
				<BookingBoxHeading>
					{strings.BROADWAY_SELECT.PROCEED_WITH_SELECTION}
				</BookingBoxHeading>
				<BookingBoxDetails>
					<BoxDetail>
						<PlaysIcon />
						<p className='block'>{productName}</p>
					</BoxDetail>
					<BoxDetail>
						<CalendarIcon />
						<p className='block'>
							{selectedDate
								? getSlotDescription(
										booking,
										pricing,
										product,
										'EN',
										false,
								  )
								: '-'}
						</p>
					</BoxDetail>
					<BoxDetail>
						<ClockIcon />
						<p className='block'>
							{selectedTime
								? getHumanReadableTime(selectedTime)
								: '-'}
						</p>
					</BoxDetail>
					<BoxDetail>
						<UserIcon />
						<p className='block'>
							{getSelectedNumberFromMap(
								getDefaultPaxType(pricing),
								selectionMap,
							)}
						</p>
					</BoxDetail>
					<BoxDetail>
						<ChairIcon />
						<p className='block'>
							{selectedTourId ? getVariantName() : '-'}
						</p>
					</BoxDetail>
				</BookingBoxDetails>
				<BookingBoxDisclaimer>
					<BoxDetail bold={true}>
						<TickIcon />
						<p className='block'>
							{strings.BROADWAY_SELECT.BEST_AVAILABLE}
						</p>
					</BoxDetail>
					<BoxDetail small={true}>
						<p className='block'>
							{strings.BROADWAY_SELECT.BEST_SEAT_DISCLAIMER}
						</p>
					</BoxDetail>
				</BookingBoxDisclaimer>
			</BookingBox>
		);
	};
	const getDrawerCTA = () => {
		return (
			<DrawerCTAContainer>
				<Button
					styleClassName='w-full rounded-lg p-3'
					onClick={ctaClickHandlerConfirm}
				>
					{strings.NEXT}
				</Button>
			</DrawerCTAContainer>
		);
	};
	return (
		<PageWrapper
			className='product-page-wrapper product-booking-wrapper'
			disabled={!ctaEnabled}
		>
			{getCalendarMarkup()}
			{getTimeSelectorMarkup()}
			{getPaxSelectionMarkup()}
			{getSeatmapSelectionMarkup()}
			<CTAContainer>
				<CTAWrapper disabled={!ctaEnabled}>
					<Button
						disabled={!ctaEnabled}
						disabledClassName='w-full rounded-lg p-3 core-primary-button'
						styleClassName='w-full rounded-lg p-3 core-primary-button'
						onClick={ctaClickHandlerNext}
					>
						{strings.NEXT}
					</Button>
				</CTAWrapper>
			</CTAContainer>
			<GenericDrawer
				content={getDrawerContent()}
				cta={getDrawerCTA()}
				isVisible={drawerVisible}
				setIsVisible={setDrawerVisible}
				analytics={{
					flowType: ANALYTICS_FLOW_TYPE.BROADWAY,
					tgid: product.id,
					type: 'Broadway Confirm Selection Drawer',
					[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
				}}
			/>
		</PageWrapper>
	);
};

const BroadwaySelectScreen = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(BroadwaySelectPage),
);

export default BroadwaySelectScreen;
