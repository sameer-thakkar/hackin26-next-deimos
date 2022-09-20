/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utilities */
import { trackPageLoaded, trackPageView } from 'Utils/analytics';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import {
	getSelectedNumberFromMap,
	getSlotDescription,
} from 'Utils/bookingUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import {
	bookingFlowPush,
	getDefaultPaxType,
	getValidBroadwayPax,
} from 'Utils/bookingFlowUtils';
import { strings } from 'Constants/strings';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

/* Components */
import Accordion from 'Components/common/productPageRevamped/accordion';
import Calendar from 'Containers/common/calendar';
import TimeSelector from 'Components/mobile/timeSelector';
import BroadwaySeatmapSelector from 'Components/common/broadwaySeatmapSelector';
import SingleTypePaxSelector from 'Components/common/singleTypePaxSelector';
import PageLoader from 'Components/common/pageLoader';
import Button from 'Components/common/button';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

/* Constants */
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	BROADWAY_ACCORDION,
	BROADWAY_MAX_PAX,
	PAGE_TYPE,
} from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

/* Assets */
import {
	CalendarIcon,
	ChairIcon,
	ClockIcon,
	PlaysIcon,
	TickIcon,
	UserIcon,
} from 'Assets/svg/bookingPage';
import Conditional from 'Components/common/conditional';

const AccordionHeading = styled.h2`
	${({ isFirst = false }) => (isFirst ? 'padding:0;' : 'padding:2.4rem 0 0;')}
	color: ${({ isDisabled }) => (isDisabled ? `#9f9f9f` : `#666666`)};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	.selection {
		color: #444444;
		margin: 1.2rem 0 2.4rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

const PageWrapper = styled.div`
	display: flex;
	margin: 40px auto 56px;
	max-width: 1200px;
	justify-content: space-between;
	@media screen and (max-width: 1248px) {
		padding: 0 2.4rem;
	}
`;

const BookingWrapper = styled.div`
	width: 66%;
`;

const BookingBoxWrapper = styled.div`
	width: 32%;
`;
const BookingBox = styled.div`
	position: sticky;
	top: 10rem;
	border: 1px solid #dadada;
	border-radius: 8px;
	padding: 2.4rem;
`;

const BookingBoxHeading = styled.h3`
	border-bottom: 1px solid #e2e2e2;
	padding-bottom: 1.2rem;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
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
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

const ButtonWrapper = styled.div`
	margin-top: 3.2rem;
`;

const BookingBoxDisclaimer = styled.div`
	padding: 1.6rem;
	background-color: #f8f8f8;
	border-radius: 1.2rem;
	margin-bottom: 4rem;
`;

const DisclaimerBoxDetail = styled.div`
	display: flex;
	margin-bottom: 1.6rem;
	p {
		margin-left: 1rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		&:only-child {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}
	}
`;

const BroadwaySelectPage = ({
	id,
	pricing,
	booking,
	availableSeatsMap,
	onTimeChange,
	onTourChange,
	onVariantChange,
	product,
	onPeopleChange,
	params: { lang },
	isPriceFetchInProgress,
	domainConfig,
}) => {
	const {
		selectedDate,
		selectedTime,
		selectionMap,
		selectedTourId,
		selectedVariantId,
	} = booking;
	const { name: productName } = product;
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
	const bookingHeaderRef = React.createRef();
	const calendarRef = React.createRef();
	const timeSelectorRef = React.createRef();
	const paxSelectorRef = React.createRef();
	const seatmapSelectorRef = React.createRef();
	const flowType = BOOKING_FLOW_TYPE.BROADWAY;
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
	const ctaClickHandler = () => {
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
					<p className='selection'>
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
							{getSlotDescription(
								booking,
								pricing,
								product,
								'EN',
								false,
							)}
						</Conditional>
					</p>
				</AccordionHeading>
			}
			clickableRegion='header'
			addHeaderPadding={false}
			isAccordionPanelOpen={
				activeAccordion.step === BROADWAY_ACCORDION.DATE
			}
			useOpenOverrideForOpenStateCalculation={true}
			openHandler={{
				handleSelection: handleAccordionToggle,
				currentStep: BROADWAY_ACCORDION.DATE,
			}}
		>
			<Calendar
				id={id}
				isSvg
				useGetTicketsClicked={false}
				isGetTicketsClicked
				isStaticPositioned={true}
				broadwayClick={{
					handleDateSelection: stageChangeHandler,
					nextStep: { step: BROADWAY_ACCORDION.TIME, isOpen: true },
				}}
			/>
		</Accordion>
	);
	const getTimeSelectorMarkup = () => (
		<Accordion
			header={
				<AccordionHeading
					isDisabled={selectedDate === null}
					ref={timeSelectorRef}
				>
					{strings.BROADWAY_SELECT.HEADERS.TIME_SELECTION_HEADER}
					<p className='selection'>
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
							{getHumanReadableTime(selectedTime)}
						</Conditional>
					</p>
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
				isDesktop={true}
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
				>
					{strings.BROADWAY_SELECT.HEADERS.PAX_SELECTION_HEADER}
					<p className='selection'>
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
							{getSelectedNumberFromMap(
								getDefaultPaxType(pricing),
								selectionMap,
							)}
						</Conditional>
					</p>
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
				isDesktop={true}
			/>
		</Accordion>
	);
	const getSeatmapSelectionMarkup = () => (
		<Accordion
			header={
				<AccordionHeading
					isDisabled={
						selectedDate === null ||
						selectedTime === null ||
						selectionMap === null
					}
					ref={seatmapSelectorRef}
					isLast={true}
				>
					{strings.BROADWAY_SELECT.HEADERS.SEAT_SELECTION_HEADER}
					<p className='selection'>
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
							{getVariantName()}
						</Conditional>
					</p>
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
		>
			<BroadwaySeatmapSelector
				id={id}
				availableSeatsMap={availableSeatsMap}
				variantSelected={setCtaEnabled}
				hideUnavailableVariants
				isDesktop
			/>
		</Accordion>
	);
	return (
		<>
			<BookingFlowHeader headerRef={bookingHeaderRef} />
			<PageWrapper>
				<BookingWrapper>
					{getCalendarMarkup()}
					{getTimeSelectorMarkup()}
					{getPaxSelectionMarkup()}
					{getSeatmapSelectionMarkup()}
					<ButtonWrapper>
						<Button
							styleClassName='w-1/2 rounded-lg p-3'
							disabledClassName='w-1/2 rounded-lg p-3 core-primary-button'
							disabled={!ctaEnabled}
							onClick={ctaClickHandler}
						>
							{strings.BROADWAY_SELECT.BUTTON_CONFIRM}
						</Button>
					</ButtonWrapper>
				</BookingWrapper>
				<BookingBoxWrapper>
					<BookingBox>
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
									{(!!selectionMap &&
										Object.values(selectionMap)?.some(
											paxNum => Number(paxNum) > 0,
										) &&
										getSelectedNumberFromMap(
											getDefaultPaxType(pricing),
											selectionMap,
										)) ||
										'-'}
								</p>
							</BoxDetail>
							<BoxDetail>
								<ChairIcon />
								<p className='block'>
									{selectedTourId ? getVariantName() : '-'}
								</p>
							</BoxDetail>
							{selectedTourId ? (
								<BookingBoxDisclaimer>
									<DisclaimerBoxDetail>
										<TickIcon />
										<p className='block'>
											{
												strings.BROADWAY_SELECT
													.BEST_AVAILABLE
											}
										</p>
									</DisclaimerBoxDetail>
									<DisclaimerBoxDetail>
										<p className='block'>
											{
												strings.BROADWAY_SELECT
													.BEST_SEAT_DISCLAIMER
											}
										</p>
									</DisclaimerBoxDetail>
								</BookingBoxDisclaimer>
							) : null}
							<div>
								<Button
									styleClassName='w-full rounded-lg p-3'
									disabledClassName='w-full rounded-lg p-3 core-primary-button'
									disabled={!ctaEnabled}
									onClick={ctaClickHandler}
								>
									{strings.BROADWAY_SELECT.BUTTON_CONFIRM}
								</Button>
							</div>
						</BookingBoxDetails>
					</BookingBox>
				</BookingBoxWrapper>
			</PageWrapper>
		</>
	);
};

const BroadwaySelectScreen = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(BroadwaySelectPage),
);

export default BroadwaySelectScreen;
