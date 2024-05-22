import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';

import Button from '@headout/aer/src/atoms/Button';

import Calendar from 'Containers/common/calendar';
import HorizontalDateList from 'Containers/common/horizontalDateList';
import VariantCardList from 'Containers/common/variantCardList';
import TimeListWrapper from 'Containers/desktop/TimeList/timeList';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import { notify } from 'Components/common/notify';
import { InlineLoader } from 'Components/common/pageLoader/styles';
import SkeletonLoader from 'Components/common/skeletonLoader';
import {
	GuidedTourPopupPropsType,
	GuidedTourPopupSidepanelProps,
	GuidedTourVariantSectionProps,
	TMoreDetailsSectionProps,
	TReviewProps,
} from 'Components/desktop/GuidedTourPopup/interface';
import {
	AnimationHeader,
	AnimationWrapper,
	ButtonsContainer,
	CloseButton,
	DateWrapper,
	GuidedTourPopupOverlay,
	GuidedTourPopupWrapper,
	LoadingVariantCardWarpper,
	LoadingVariantWrapper,
	MoreDetailsPopup,
	PopupSidePanel,
	ReviewCardWrapper,
	SelectionWrapper,
	TimeWrapper,
	TransparentOverlay,
	VariantWrapper,
} from 'Components/desktop/GuidedTourPopup/styles';

import { CLOSE } from 'Assets/commonSvgs';
import { DoubleQuotesIcon, RightArrowChevron } from 'Assets/svg/selectScreen';

import useOnScreen from 'Hooks/useOnScreen';
import { useScrollLock } from 'Hooks/useScrollLock';
import { trackDateSelected, trackEvent } from 'Utils/analytics';
import { getDateWeekRange } from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import {
	getDistinctTimes,
	getPriceFetchingStatusForDate,
	getPriceStoreStatus,
} from 'Utils/pricingUtils';
import {
	getCancellationPolicyContent,
	getUniqueRandomOutputs,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getVariantList } from 'Utils/tourUtils';
import { pushPageQuery } from 'Utils/urlUtils';

import { fetchPricingForRange } from 'Thunks/pricing';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	GUIDED_TOUR_UPGRADE_MAPPING,
	NOTIFY_TOAST_TYPES,
	PRICE_FETCH_STATUS,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

const Reviews = ({ reviewText, className, children }: TReviewProps) => {
	return (
		<ReviewCardWrapper className={className}>
			<Conditional if={children}>{children}</Conditional>
			<Conditional if={!children}>
				<p className='review-label'>{reviewText}</p>
				{DoubleQuotesIcon}
			</Conditional>
		</ReviewCardWrapper>
	);
};

const AnimatedCarousel = ({
	isMobile,
	globalTrackingProperties,
}: {
	isMobile?: boolean;
	globalTrackingProperties: any;
}) => {
	const wrapperRef = useRef(null);
	const isOnScreen = useOnScreen({
		ref: wrapperRef,
	});
	const [topSlide, setTopSlide] = useState(0);
	const [triggerAppend, setTriggerAppend] = useState(true);
	const [reviews, setReviews] = useState<any[]>([]);
	const [isTracked, setIsTracked] = useState(false);
	const appendSlide = (currSlide: number) => {
		if (!triggerAppend) {
			setTriggerAppend(true);
			return;
		}
		setTriggerAppend(false);
		const topSlideIndex =
			currSlide === reviews.length - 1 ? 0 : currSlide + 1;
		setTopSlide(topSlideIndex);
	};

	const getClassName = (idx: number) => {
		if (idx === topSlide) return 'top-slide';
		if (
			idx === topSlide + 1 ||
			(topSlide === reviews.length - 1 && idx === 0)
		)
			return 'bottom-slide';
	};

	useEffect(() => {
		const sampleArray = Object.values(
			strings.GUIDED_TOUR_POPUP.GUIDED_TOUR_REVIEWS,
		).filter(str => str);
		const randomReviews =
			getUniqueRandomOutputs({
				sampleArray,
				outputCount: 3,
			}) ?? [];
		setReviews(prevReviews => [...prevReviews, ...randomReviews]);
	}, []);

	useEffect(() => {
		if (isTracked || !isOnScreen) return;
		setIsTracked(true);
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
			[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
				EXPERIMENT_NAMES.GUIDED_TOUR,
			[ANALYTICS_PROPERTIES.COMPONENT_NAME]: 'Reviews Component',
			...globalTrackingProperties,
		});
	}, [isOnScreen, topSlide]);

	return (
		<>
			<AnimationHeader>
				{strings.GUIDED_TOUR_POPUP.HEAR_FROM_OUR_GUESTS}
			</AnimationHeader>
			<AnimationWrapper
				ref={wrapperRef}
				onAnimationEnd={() => appendSlide(topSlide)}
			>
				{reviews.map((review, idx) => {
					return (
						<Reviews
							isMobile={isMobile}
							key={`review${idx}`}
							reviewText={review}
							className={getClassName(idx)}
						/>
					);
				})}
				<Reviews className='place-holder' />
			</AnimationWrapper>
		</>
	);
};

const MoreDetailsSection = ({ content, heading }: TMoreDetailsSectionProps) => {
	if (!content) return null;
	return (
		<span>
			<Conditional if={heading}>
				<h2>{heading}</h2>
			</Conditional>
			<div
				dangerouslySetInnerHTML={{
					__html: content,
				}}
			/>
		</span>
	);
};

const LoadingVariantCard = () => (
	<LoadingVariantWrapper>
		<SkeletonLoader
			width='22rem'
			height='2rem'
			margin='0 0 4rem'
			borderRadius='4'
		/>
		<SkeletonLoader
			width='8.5rem'
			height='1.6rem'
			margin='0 0 0.2rem'
			borderRadius='4'
		/>
		<SkeletonLoader
			width='22rem'
			height='2rem'
			margin='0 0 1.6rem'
			borderRadius='4'
		/>
		<SkeletonLoader
			width='22rem'
			height='3.6rem'
			margin='0 0 4rem'
			borderRadius='4'
		/>
	</LoadingVariantWrapper>
);

export const GuidedTourPopupLoader = ({
	onClose,
	globalTrackingProperties,
}: {
	onClose: () => void;
	globalTrackingProperties: any;
}) => {
	useScrollLock({ lockScroll: true });
	return (
		<>
			<GuidedTourPopupOverlay
				onClick={() => {
					trackEvent({
						eventName: 'Outside Popup Overlay Clicked',
						...globalTrackingProperties,
					});
				}}
			/>
			<GuidedTourPopupWrapper isLoading>
				<CloseButton onClick={onClose}>{CLOSE}</CloseButton>
				<InlineLoader />
			</GuidedTourPopupWrapper>
		</>
	);
};

export const GuidedTourVariantSection = ({
	id,
	product,
	pricing,
	isPriceFetchInProgress,
	shakeVariantHeading,
	setShakeVariantHeading,
	ticketTgid,
	globalTrackingProperties,
	params,
	onVariantChange,
	onTourClick,
	onSlotSelect,
	setClosestAvailableDate,
	setBookingTime,
	selectedDate,
	selectedVariantId,
	inventoryData,
}: GuidedTourVariantSectionProps) => {
	const variantContainerRef = useRef(null);
	const isVariantContainerOnScreen = useOnScreen({
		ref: variantContainerRef,
	});
	const [isVariantTracked, setIsVariantTracked] = useState(false);
	useEffect(() => {
		if (isVariantContainerOnScreen && !isVariantTracked) {
			setIsVariantTracked(true);
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.GUIDED_TOUR,
				[ANALYTICS_PROPERTIES.COMPONENT_NAME]: 'Variant Card Component',
				...globalTrackingProperties,
			});
		}
	}, [isVariantContainerOnScreen]);
	const onClosestAvailableClick = ({
		dateSelected,
		prevDate,
	}: {
		dateSelected: string;
		prevDate: string;
	}) => {
		notify.show(
			strings.formatString(
				strings.GUIDED_TOUR_POPUP.ERROR.DATE_CHANGED_AUTOMATICALLY,
				dayjs(dateSelected).format('MMM D, YYYY'),
			),
			NOTIFY_TOAST_TYPES.WARN,
			3000,
		);
		trackDateSelected({
			eventName: 'Select Page Popup Date Selected',
			tgid: id,
			date: dateSelected,
			prevDate,
			isDefaultDate: true,
		});
	};
	if (isPriceFetchInProgress)
		return (
			<VariantWrapper shakeHeading={shakeVariantHeading}>
				<h2
					onAnimationEnd={() => {
						setShakeVariantHeading(false);
					}}
				>
					{strings.VP_TITLE_SELECT_PREFERENCE}
				</h2>
				<LoadingVariantCardWarpper>
					<LoadingVariantCard key='loader1' />
					<LoadingVariantCard key='loader2' />
					<LoadingVariantCard key='loader3' />
				</LoadingVariantCardWarpper>
			</VariantWrapper>
		);
	return (
		<VariantWrapper
			ref={variantContainerRef}
			shakeHeading={shakeVariantHeading}
		>
			<h2
				onAnimationEnd={() => {
					setShakeVariantHeading(false);
				}}
			>
				{strings.VP_TITLE_SELECT_PREFERENCE}
			</h2>
			<VariantCardList
				id={id}
				product={product}
				pricing={pricing}
				onClosestAvailableClick={onClosestAvailableClick}
				gap='2.4rem'
				showVariantCardForSingleVariant
				hideVariantDetails
				preventScroll
				isInGuidedTourPopup
				fetchInventory={false}
				variantName={
					ticketTgid &&
					GUIDED_TOUR_UPGRADE_MAPPING[ticketTgid]
						.guided_tour_variant_name
				}
				params={params}
				onVariantChange={onVariantChange}
				onTourClick={onTourClick}
				onSlotSelect={onSlotSelect}
				setClosestAvailableDate={setClosestAvailableDate}
				setBookingTime={setBookingTime}
				selectedDate={selectedDate}
				selectedVariantId={selectedVariantId}
				inventoryData={inventoryData}
				isPriceFetchInProgress={isPriceFetchInProgress}
			/>
		</VariantWrapper>
	);
};

const GuidedTourPopupSidepanel = ({
	product,
	imgUrl,
	isMoreDetailsPopupOpen,
	setMoreDetailsPopupOpen,
	priceDiff,
	onMoreDetailsClose,
	globalTrackingProperties,
}: GuidedTourPopupSidepanelProps) => {
	const {
		imageUploads,
		name,
		exclusions,
		inclusions,
		cancellationPolicyV2: cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
		currency,
	} = product;
	const priceDiffFormattedString = formatPrice(Math.abs(priceDiff), currency);
	const priceRef = useRef(null);
	const isOnScreen = useOnScreen({
		ref: priceRef,
	});
	const [isTracked, setIsTracked] = useState(false);
	useEffect(() => {
		if (isOnScreen && !isTracked) {
			setIsTracked(true);
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.GUIDED_TOUR,
				[ANALYTICS_PROPERTIES.COMPONENT_NAME]: 'Price Diff Component',
				...globalTrackingProperties,
			});
		}
	}, [isOnScreen]);
	return (
		<PopupSidePanel>
			<Image
				src={imgUrl ?? imageUploads?.[0]?.url}
				alt={`${name} image`}
				width={305}
				height={164}
				priority
			/>
			<div className='side-panel-content-wrapper'>
				<h1
					ref={priceRef}
					dangerouslySetInnerHTML={{
						__html: strings.formatString(
							priceDiff > 0
								? strings.GUIDED_TOUR_POPUP.LEVEL_UP
								: strings.GUIDED_TOUR_POPUP.LEVEL_UP_ALT,
							`<span>${priceDiffFormattedString}</span>`,
						),
					}}
				/>
				<h2>{strings.GUIDED_TOUR_POPUP.DETAIL}</h2>
				<div
					className='more-details-wrapper'
					onClick={() => {
						setMoreDetailsPopupOpen(true);
						trackEvent({
							eventName:
								ANALYTICS_EVENTS.SELECT_PAGE_POPUP_OPENED,
							[ANALYTICS_PROPERTIES.POPUP_TYPE]:
								'More Details Popup',
							...globalTrackingProperties,
						});
					}}
				>
					{strings.GUIDED_TOUR_POPUP.CTA.INCLUSIONS_CTA}
					<RightArrowChevron />
					<Conditional if={isMoreDetailsPopupOpen}>
						<TransparentOverlay
							onClick={e => {
								setMoreDetailsPopupOpen(false);
								trackEvent({
									eventName:
										ANALYTICS_EVENTS.SELECT_PAGE_POPUP_CLOSED,
									[ANALYTICS_PROPERTIES.POPUP_TYPE]:
										'More Details Popup',
									[ANALYTICS_PROPERTIES.CTA_TYPE]:
										'Clicked outside popup',
									...globalTrackingProperties,
								});
								e.stopPropagation();
							}}
						/>
						<MoreDetailsPopup>
							<div className='popup-header'>
								{strings.GUIDED_TOUR_POPUP.CTA.INCLUSIONS_CTA}
								<span onClick={onMoreDetailsClose}>
									{CLOSE}
								</span>
							</div>
							<div className='popup-body'>
								<MoreDetailsSection
									content={inclusions}
									heading={strings.PP_HEADING_INCLUSIONS}
								/>
								<MoreDetailsSection
									content={exclusions}
									heading={strings.PP_HEADING_EXCLUSIONS}
								/>
								<MoreDetailsSection
									content={getCancellationPolicyContent({
										cancellationPolicy,
										reschedulePolicy,
										ticketValidity,
									})}
								/>
							</div>
						</MoreDetailsPopup>
					</Conditional>
				</div>
				<AnimatedCarousel
					globalTrackingProperties={globalTrackingProperties}
				/>
			</div>
		</PopupSidePanel>
	);
};

export const GuidedTourPopup = ({
	id,
	onClose,
	onSkip,
	lang,
	imgUrl,
	onCheckoutClick,
	selectedTicketPrice,
	ticketTgid,
	ticketVariantId,
	params,
	onVariantChange,
	onTourClick,
	onSlotSelect,
	setClosestAvailableDate,
	setBookingTime,
}: GuidedTourPopupPropsType) => {
	const dateContainerRef = useRef(null);
	const timeContainerRef = useRef(null);
	const isDateContainerOnScreen = useOnScreen({ ref: dateContainerRef });
	const isTimeContainerOnScreen = useOnScreen({ ref: timeContainerRef });
	const dispatch = useDispatch();
	const { selectedDate, selectedTime, selectedTourId, selectedVariantId } =
		useSelector(state => getBooking(state, id));
	const {
		inventoryData,
		product = {},
		pricing = {},
		isPriceFetchInProgress,
	} = useSelector(state => {
		const priceFetchingStatus = getPriceFetchingStatusForDate({
			status: getPriceStoreStatus(state),
			date: selectedDate,
			productId: id,
		});
		const pricing = getPricing(state, id);
		return {
			inventoryData: getCalendarInventories(state, id),
			product: getProduct(state, id),
			pricing,
			isPriceFetchInProgress:
				priceFetchingStatus === PRICE_FETCH_STATUS.IN_PROGRESS ||
				!pricing ||
				Object.keys(pricing).length === 0,
		};
	});
	const { listingPrice, currency } = product;
	const { sortedInventoryDates } = inventoryData ?? {};
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);
	const [isTimeDropdownOpen, setTimeDropDownOpen] = useState(true);
	const [shakeVariantHeading, setShakeVariantHeading] = useState(false);
	const [shakeTimeHeading, setShakeTimeHeading] = useState(false);
	const [isMoreDetailsPopupOpen, setMoreDetailsPopupOpen] = useState(false);
	const [isDateTracked, setIsDateTracked] = useState(false);
	const [isTimeTracked, setIsTimeTracked] = useState(false);
	const priceDiff =
		(inventoryData?.inventoryMap?.[selectedDate]?.listingPrice ?? 0) -
		selectedTicketPrice;
	let isMultiVariantSingleAvailability = false;
	if (selectedDate && selectedTime && !isPriceFetchInProgress) {
		const variantList = getVariantList(pricing, selectedDate, selectedTime);
		isMultiVariantSingleAvailability =
			variantList?.length === 1 && variantList[0].isAvailable;
	}
	const { availabilities } = pricing;
	const isSingleTimeSlot =
		availabilities &&
		getDistinctTimes(
			availabilities,
			{ date: selectedDate, tourId: selectedTourId },
			true,
		)?.length === 1;
	const globalTrackingProperties = {
		'Price Difference': priceDiff,
		'Experiment TGID': ticketTgid,
		'Experiment Variant ID': ticketVariantId,
		'Guided Tour TGID': id,
		currency: currency.code,
	};
	const onCalendarOpen = () => {
		setIsCalendarOpen(true);
		trackEvent({
			eventName: 'Select Page Popup More Dates Clicked',
			...globalTrackingProperties,
		});
	};
	const onCalendarClose = () => {
		setIsCalendarOpen(false);
	};
	const onMoreDetailsPopupClose = (e: MouseEvent) => {
		setMoreDetailsPopupOpen(false);
		trackEvent({
			eventName: ANALYTICS_EVENTS.SELECT_PAGE_POPUP_CLOSED,
			[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'More Details Popup',
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Close Button',
			...globalTrackingProperties,
		});
		e.stopPropagation();
	};

	const handleProceed = () => {
		trackEvent({
			eventName: 'Select Page Popup CTA Clicked',
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Proceed',
			...globalTrackingProperties,
		});
		if (!selectedVariantId) {
			setShakeVariantHeading(true);
			notify.show(
				strings.GUIDED_TOUR_POPUP.ERROR.VARIANT_NOT_SELECTED,
				NOTIFY_TOAST_TYPES.ERROR,
				3000,
			);
			return;
		}
		if (!selectedTime) {
			setShakeTimeHeading(true);
			notify.show(
				strings.GUIDED_TOUR_POPUP.ERROR.TIME_NOT_SELECTED,
				NOTIFY_TOAST_TYPES.ERROR,
				3000,
			);
			return;
		}
		pushPageQuery({ wasGuidedTourPopupOpen: true }, false, {});
		onCheckoutClick(
			id,
			selectedTourId,
			selectedVariantId,
			selectedTime,
			selectedDate,
			pricing,
		);
	};

	useEffect(() => {
		if (
			!selectedDate ||
			isPriceFetchInProgress ||
			(pricing.sortedInventoryDates ?? []).includes(selectedDate)
		)
			return;
		const dateRange = getDateWeekRange(selectedDate);
		dispatch(
			fetchPricingForRange({
				productId: id,
				lang,
				selectedDate,
				...dateRange,
			}),
		);
	}, [selectedDate]);

	useEffect(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SELECT_PAGE_POPUP_OPENED,
			[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Upgrade Popup',
			...globalTrackingProperties,
		});
	}, []);

	useEffect(() => {
		let isProductAvailable = Boolean(listingPrice);
		if (sortedInventoryDates) {
			isProductAvailable =
				Boolean(listingPrice) && sortedInventoryDates?.length;
		}
		if (isProductAvailable) return;
		trackEvent({
			eventName: 'Guided Tour 0 availability',
			...globalTrackingProperties,
		});
		onSkip();
	}, [listingPrice, sortedInventoryDates]);

	useEffect(() => {
		if (isDateContainerOnScreen && !isDateTracked) {
			setIsDateTracked(true);
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.GUIDED_TOUR,
				[ANALYTICS_PROPERTIES.COMPONENT_NAME]: 'Date Component',
				...globalTrackingProperties,
			});
		}
		if (isTimeContainerOnScreen && !isTimeTracked) {
			setIsTimeTracked(true);
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.GUIDED_TOUR,
				[ANALYTICS_PROPERTIES.COMPONENT_NAME]: 'Time Component',
				...globalTrackingProperties,
			});
		}
	}, [isDateContainerOnScreen, isTimeContainerOnScreen]);

	useScrollLock({ lockScroll: true });

	return (
		<>
			<GuidedTourPopupOverlay
				onClick={() => {
					if (isMoreDetailsPopupOpen) {
						trackEvent({
							eventName:
								ANALYTICS_EVENTS.SELECT_PAGE_POPUP_CLOSED,
							[ANALYTICS_PROPERTIES.POPUP_TYPE]:
								'More Details Popup',
							[ANALYTICS_PROPERTIES.CTA_TYPE]:
								'Clicked outside popup',
							...globalTrackingProperties,
						});
						trackEvent({
							eventName: 'Select Page Popup CTA Clicked',
							[ANALYTICS_PROPERTIES.CTA_TYPE]: 'More Details',
							...globalTrackingProperties,
						});
						setMoreDetailsPopupOpen(false);
					} else
						trackEvent({
							eventName: 'Outside Popup Overlay Clicked',
							...globalTrackingProperties,
						});
				}}
			/>
			<GuidedTourPopupWrapper>
				<GuidedTourPopupSidepanel
					globalTrackingProperties={globalTrackingProperties}
					product={product}
					imgUrl={imgUrl}
					isMoreDetailsPopupOpen={isMoreDetailsPopupOpen}
					setMoreDetailsPopupOpen={setMoreDetailsPopupOpen}
					priceDiff={priceDiff}
					onMoreDetailsClose={onMoreDetailsPopupClose}
				/>
				<CloseButton onClick={onClose}>{CLOSE}</CloseButton>
				<SelectionWrapper>
					<DateWrapper ref={dateContainerRef}>
						<h2>{strings.VP_TITLE_SELECT_DATE}</h2>
						<HorizontalDateList
							// @ts-expect-error TS(2769): No overload matches this call.
							id={id}
							inventoryData={inventoryData}
							onClickMoreDates={onCalendarOpen}
							lang={lang}
							trackDateChangeFunc={({ ...props }) =>
								trackDateSelected({
									...props,
									tgid: id,
									eventName:
										'Select Page Popup Date Selected',
								})
							}
						/>
						<Conditional if={isCalendarOpen}>
							<Calendar
								id={id}
								onClose={onCalendarClose}
								showOverlay={false}
								isSingleCalendar
								isStaticPositioned
								allowPageScroll
							/>
						</Conditional>
					</DateWrapper>

					<GuidedTourVariantSection
						product={product}
						pricing={pricing}
						globalTrackingProperties={globalTrackingProperties}
						isPriceFetchInProgress={
							isPriceFetchInProgress || !Object.keys(pricing)
						}
						setShakeVariantHeading={setShakeVariantHeading}
						id={id}
						shakeVariantHeading={shakeVariantHeading}
						ticketTgid={ticketTgid}
						params={params}
						onVariantChange={onVariantChange}
						onTourClick={onTourClick}
						onSlotSelect={onSlotSelect}
						setClosestAvailableDate={setClosestAvailableDate}
						setBookingTime={setBookingTime}
						selectedDate={selectedDate}
						selectedVariantId={selectedVariantId}
						inventoryData={inventoryData}
					/>
					<Conditional if={selectedVariantId}>
						<TimeWrapper
							ref={timeContainerRef}
							isSingleTimeSlot={isSingleTimeSlot}
							shakeHeading={shakeTimeHeading}
							onAnimationEnd={() => {
								setShakeTimeHeading(false);
							}}
						>
							<TimeListWrapper
								openUpwards
								disableAutoSelect
								trackSelectionEventName='Select Page Popup Time Selected'
								id={id}
								isTimeDropdownOpen={isTimeDropdownOpen}
								setDefaultOpen={setTimeDropDownOpen}
								isMultiVariantSingleAvailability={
									isMultiVariantSingleAvailability
								}
							/>
						</TimeWrapper>
					</Conditional>
				</SelectionWrapper>
				<ButtonsContainer $animateButton={selectedVariantId}>
					<Button
						size='large'
						color='purps'
						variant='secondary'
						width='11.25rem'
						className='skip-button'
						onClick={() => {
							trackEvent({
								eventName: 'Select Page Popup CTA Clicked',
								[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Skip',
								...globalTrackingProperties,
							});
							trackEvent({
								eventName:
									ANALYTICS_EVENTS.SELECT_PAGE_POPUP_CLOSED,
								[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Skip',
								...globalTrackingProperties,
							});
							onSkip();
						}}
						text={strings.COMBO_UPSELL.CTA.SKIP}
					/>
					<Conditional if={selectedVariantId}>
						<Button
							size='large'
							color='purps'
							variant='secondary'
							width='11.25rem'
							className='skip-button-placeholder'
							onClick={() => {
								trackEvent({
									eventName: 'Select Page Popup CTA Clicked',
									[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Skip',
									...globalTrackingProperties,
								});
								trackEvent({
									eventName:
										ANALYTICS_EVENTS.SELECT_PAGE_POPUP_CLOSED,
									[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Skip',
									...globalTrackingProperties,
								});
								onSkip();
							}}
							text={strings.COMBO_UPSELL.CTA.SKIP}
						/>
						<Button
							size='large'
							color='purps'
							variant='primary'
							width='11.25rem'
							onClick={handleProceed}
							text={strings.GUIDED_TOUR_POPUP.CTA.PROCEED}
						/>
					</Conditional>
				</ButtonsContainer>
			</GuidedTourPopupWrapper>
		</>
	);
};
