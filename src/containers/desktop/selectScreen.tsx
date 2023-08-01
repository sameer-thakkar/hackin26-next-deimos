import React from 'react';
import { connect } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import { getFontDetailsByLabel, TextBlock } from '@headout/aer';

import TourWrapper from 'Containers/common/tourWrapper';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import TimeListWrapper from 'Containers/desktop/timeList';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import DateListWrapper from 'Components/common/dateListWrapper';
import LivePriceBanner from 'Components/common/livePriceBanner';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import ImageModal from 'Components/desktop/imageModal';
import TourSelectionBar from 'Components/desktop/tourSelectionBar';

import { CloseMin, InfoIcon, PointFinger } from 'Assets/svg/selectScreen';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { trackPageLoaded } from 'Utils/analytics';
import {
	bookingFlowPush,
	getAnalyticsFlowType,
	getCheckoutMetadataRequestObject,
	getCurrentBookingStage,
	getFirstSlotForSelectedTour,
	getFlowType,
	isSingleDateProduct,
	isSingleTimeProduct,
	isSingleTourProduct,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { isLttShow, triggerSelectPageEvents } from 'Utils/bookingUtils';
import { copyTextToClipboard } from 'Utils/clipboardUtils';
import dayjs from 'Utils/dayjsUtil';
import { getExitIntentPopupData } from 'Utils/exitIntentExperimentUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { isWhitelabel } from 'Utils/hostUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { readDateSelection, readTimeSelection } from 'Utils/localStorageUtils';
import { getAvailableInventory } from 'Utils/pricingUtils';
import {
	getBookPageInstructions,
	getFlowType as getProductFlowType,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrentLanguageCode,
	getDomainConfig,
	getHost,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedTourId,
} from 'Utils/stateUtils';
import { getVariantList } from 'Utils/tourUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	NORMAL_BOOKING_FLOW,
	PAGE_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

const Section = styled.div`
	display: grid;
	grid-row-gap: 3.2rem;
	max-width: 79.3rem;
	column-gap: 0.8rem;

	&.hidden-element {
		display: none;
	}

	&:empty {
		display: none;
	}

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 99.125rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 88.11rem;
	}
`;

const SelectScreenWrapper = styled.div<{
	hasBookPageInstructions?: boolean;
	showPromoBanner?: boolean;
}>`
	display: grid;
	grid-row-gap: 6rem;
	max-width: 120rem;
	margin: ${({ hasBookPageInstructions, showPromoBanner }) =>
		hasBookPageInstructions || showPromoBanner
			? '0 auto 3.2rem'
			: '3.2rem auto'};

	.instructions-banner {
		margin-bottom: 0.8rem;
	}

	.page-loader.overlay {
		left: 0;
		top: 0;
	}
`;

const TitlePillWrapper = styled.div`
	display: grid;
	align-items: center;
	grid-template-columns: auto auto;
	justify-content: left;
	column-gap: 1.2rem;
`;

const Pill = styled.div`
	border-radius: 3.6rem;
	display: grid;
	align-items: center;
	width: max-content;
	padding: 0.6rem 1rem 0.6rem 0.8rem;
	grid-template-columns: 1.2rem auto;
	justify-content: left;
	column-gap: 0.4rem;
	background: ${colors.JOY_MUSTARD_LIGHT};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};

	&.nudge {
		animation: nudge alternate 50ms 3.5;
	}

	svg {
		height: 1.2rem;
		width: 1.2rem;
	}

	@keyframes nudge {
		from {
			transform: translateX(-5%);
		}

		to {
			transform: translateX(5%);
		}
	}
`;

const InfoBanner = styled.div`
	display: grid;
	grid-template-columns: 2rem auto 1.6rem;
	margin-bottom: -0.8rem;
	grid-column-gap: 0.4rem;
	align-items: center;
	background-color: ${colors.FADED_PALE};
	color: ${colors.GREY_DS.G2};
	padding: 1.2rem;
	padding-right: 1.4rem;
	border-radius: 0.4rem;

	svg {
		height: 2rem;
		width: 2rem;

		path {
			stroke: ${colors.JOY_MUSTARD_3};
		}
	}

	svg.close-icon {
		cursor: pointer;
		height: 1.6rem;
		width: 1.6rem;

		path {
			stroke: ${colors.GREY_DS.G2};
		}
	}

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}

		b {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		}
	}
`;

type SelectScreenProps = {
	id?: string;
	product?: any;
	pricing?: any;
	inventoryData?: any;
	booking?: any;
	setTime: (...args: any[]) => any;
	router: any;
	setBookingVariant: any;
	setBookingTour: any;
	languageCode: any;
	setSlot: any;
	clearTimeSelection: any;
	isPriceFetchInProgress: any;
	preSelectFirstAvailableTour: any;
	flowType: any;
	hsid: any;
	host: any;
	domainConfig: any;
	changeBookingDate: any;
	isOpenDated: any;
	onFetchCheckoutMetadata: any;
};

const SelectScreen = ({
	id,
	product,
	pricing,
	inventoryData,
	booking,
	setTime,
	router,
	setBookingVariant,
	setBookingTour,
	languageCode,
	setSlot,
	clearTimeSelection,
	isPriceFetchInProgress,
	preSelectFirstAvailableTour,
	flowType,
	hsid,
	host,
	// @ts-expect-error
	domainConfig,
	changeBookingDate,
	isOpenDated,
	onFetchCheckoutMetadata,
}: SelectScreenProps) => {
	const { selectedDate, selectedTime, selectedTourId, selectedVariantId } =
		booking;
	const { couponCode } = router.query;
	const [isExitIntentPopupOpen, toggleExitIntentPopup] =
		React.useState(false);
	const [showDateChangeBanner, toggleDateChangeBanner] =
		React.useState(false);
	const [isExperimentTracked, setExperimentTracked] = React.useState(false);
	const [showPromoBanner, setShowPromoBanner] = React.useState(!!couponCode);
	const [isTimeDropdownOpen, setIsTimeDropdownOpen] = React.useState(false);
	const [isFirstRender, setIsFirstRender] = React.useState(true);

	const [highlightTimeSelection, toggleHighlightTimeSelection] =
		React.useState(false);
	const [pageLoadTracked, setPageLoaded] = React.useState(false);
	const [dateUpdated, setDateUpdated] = React.useState(false);
	const [autoScrollTimeEl, toggleAutoScrollTimeEl] = React.useState(false);
	// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
	const pillRef = React.createRef(null);
	const bookingFlowType = getFlowType(pricing, id);

	const isLtt = isLttShow(host);

	const getFirstAvailableTour = () => {
		const { inventoryMap, tourMap } = pricing;
		let firstAvailableTour;
		if (selectedDate) {
			const inventoryByDate = inventoryMap?.[selectedDate];
			Object.keys(inventoryByDate || {}).every(tourIdStr => {
				const tourId = String(tourIdStr);
				const inv = inventoryByDate[tourId];
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;
				const firstSlot = inv?.[0];

				firstAvailableTour = {
					id: tourId,
					variantId,
					isAvailable: true,
					tour,
					scheduleInventory: firstSlot,
				};
				return false;
			});
		} else {
			return null;
		}
		return firstAvailableTour ?? null;
	};
	React.useEffect(() => {
		if (isOpenDated) {
			const checkoutMetadataRequestObject =
				getCheckoutMetadataRequestObject({
					booking,
					pricing,
				});
			onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		}
	}, [isOpenDated, selectedVariantId]);

	React.useEffect(() => {
		if (
			hsid === '' ||
			!isWhitelabel({ host }) ||
			flowType !== NORMAL_BOOKING_FLOW ||
			isExperimentTracked
		)
			return;

		if (!isExperimentTracked) {
			setExperimentTracked(true);
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SELECT_SCREEN_PAX,
				hsid,
				true,
			);
		}
	}, [hsid]);

	React.useEffect(() => {
		if (isLtt) changeBookingDate({ id, date: null });
	}, []);

	const setDefaultTour = () => {
		const { availabilities, tourMap } = pricing;
		// For page to function, need to set tourId if single tour products
		if (availabilities.length > 0) {
			const { tourId } = availabilities?.[0] ?? {};
			const tour = tourMap?.[String(tourId)]?.[0];
			const variantId = Number(tour?.variantId);
			setBookingVariant({ id, variantId, defaultSelection: true });
			setBookingTour({
				id,
				tourId: Number(tourId),
				defaultSelection: true,
			});
		}
	};

	const setDefaultTime = (id: any, pricing: any, defaultInventory: any) => {
		const { startTime } = defaultInventory;
		const cachedTime = validateTimeSelection(
			pricing,
			readDateSelection(id),
			readTimeSelection(id),
		);
		setTime({ id, time: cachedTime || startTime, defaultSelection: true });
	};

	const preSelectChoices = () => {
		const firstAvailableTour = getFirstAvailableTour();
		if (firstAvailableTour) {
			const {
				id: tourId,
				tour: { variantId },
				scheduleInventory: { startTime },
			} = firstAvailableTour;
			setBookingTour({ id: id, tourId: Number(tourId) });
			setBookingVariant({
				id: id,
				variantId: variantId,
				defaultSelection: true,
			});
			const { inventoryStructure } = inventoryData;
			const isSingleTimeSlot =
				pricing?.inventoryMapByTourDate?.[Number(tourId)]?.[
					selectedDate
				]?.length === 1;
			if (
				!(
					isSingleDateProduct(inventoryStructure) ||
					isSingleTourProduct(inventoryStructure) ||
					isSingleTimeProduct(inventoryStructure) ||
					isSingleTimeSlot
				)
			) {
				clearTimeSelection({ id: id });
			} else {
				setSlot({
					id: id,
					tourId: Number(tourId),
					time: startTime,
					pricing: pricing,
				});
			}
		}
	};
	React.useEffect(() => {
		toggleHighlightTimeSelection(false);
	}, [selectedTime]);

	React.useEffect(() => {
		const { listingPrice, livePricingSupported } = product;
		const { selectedTourId } = booking;

		// reset scroll to 0 on popState from Checkout Page.
		setTimeout(() => {
			reactScroll.scrollToTop();
		}, 0);
		if (!listingPrice) return;

		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing, product);
		const { inventoryStructure } = inventoryData;
		const { tours } = pricing;
		const toursCount = tours?.length;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		if (
			!selectedTourId &&
			isSingleTourProduct(inventoryStructure) &&
			booking
		) {
			setDefaultTour();
		}

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			isLivePricingEnabled,
		});
	}, []);

	useDidUpdateEffect(() => {
		// Reset time selection on date change.
		const { inventoryStructure } = inventoryData;
		if (
			!(
				isSingleDateProduct(inventoryStructure) ||
				isSingleTourProduct(inventoryStructure) ||
				isSingleTimeProduct(inventoryStructure)
			)
		)
			clearTimeSelection({ id, time: null });
	}, [
		clearTimeSelection,
		id,
		selectedDate,
		inventoryData?.inventoryStructure,
	]);

	useDidUpdateEffect(() => {
		// Clear time selection every time the selected date, tour or variant changes and more than one time slots available
		if (isOpenDated) return;
		const { inventoryMapByTourDate } = pricing;
		if (
			selectedTourId &&
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate]?.length >
				1 &&
			!isFirstRender
		) {
			clearTimeSelection({ id, time: null });
		}

		// TimeSlot dropdown is only rendered when date and variant have been selected
		if (selectedDate && selectedVariantId) {
			setIsFirstRender(false);
		}
		toggleAutoScrollTimeEl(false);
		setIsTimeDropdownOpen(true);
	}, [selectedDate, selectedTourId, selectedVariantId]);
	useDidUpdateEffect(() => {
		if (selectedTime) {
			setIsTimeDropdownOpen(false);
			toggleAutoScrollTimeEl(true);
		}
	}, [selectedTime]);

	React.useEffect(() => {
		setDateUpdated(true);
		if (typeof window !== 'undefined' && pillRef?.current) {
			const pillEl = pillRef.current;
			if (pillEl) {
				const dataset = (pillEl as any).dataset;
				if (dataset.animationTimeout)
					clearTimeout(dataset.animationTimeout);
				(pillEl as any).classList.add('nudge');
				const timeout = setTimeout(() => {
					(pillEl as any).classList.remove('nudge');
				}, 1500);
				dataset.animationTimeout = timeout;
			}
		}
		if (pricing) {
			const { inventoryStructure } = inventoryData;
			const { tours, inventoryMapByTourDate } = pricing;
			const isSingleTour = tours.length === 1;
			const [firstTour] = tours;
			const defaultInventory = getAvailableInventory(
				{ date: selectedDate },
				pricing,
			);
			const isSingleTourSingleTimeSlot = isSingleTour
				? inventoryMapByTourDate?.[firstTour?.id]?.[selectedDate]
						?.length === 1
				: false;
			if (preSelectFirstAvailableTour) preSelectChoices();
			// Auto select time if single time slot + current selected time is not valid.
			if (
				isSingleTourSingleTimeSlot &&
				defaultInventory?.startTime !== selectedTime
			) {
				if (defaultInventory) {
					setDefaultTime(id, pricing, defaultInventory);
				}
			}
			if (
				!selectedTime &&
				(isSingleDateProduct(inventoryStructure) ||
					isSingleTourProduct(inventoryStructure))
			) {
				if (defaultInventory) {
					setDefaultTime(id, pricing, defaultInventory);
				}
			}
		}
	}, [selectedDate, pricing]);

	React.useEffect(() => {
		toggleAutoScrollTimeEl(false);
	}, [selectedDate]);

	React.useEffect(() => {
		if (!pricing || !product || isPriceFetchInProgress) return; // pageLoader condition.
		setPageLoaded(true);
		if (preSelectFirstAvailableTour) preSelectChoices();
		if (!pageLoadTracked)
			trackPageLoaded({
				pageType: PAGE_TYPE.SELECT,
				'Flow Type': getAnalyticsFlowType(pricing),
			});
	}, [pageLoadTracked, pricing, product]);

	React.useEffect(() => {
		if (!selectedTime) {
			if (preSelectFirstAvailableTour) preSelectChoices();
		}
	}, [selectedTime]);

	if (!pricing || !product || isPriceFetchInProgress) {
		return <PageLoader />;
	}

	const onTourItemClick = () => {
		toggleAutoScrollTimeEl(true);
	};

	const closePromoBanner = () => {
		setShowPromoBanner(false);
	};

	const exitIntentPopupData = getExitIntentPopupData();
	const { inventoryStructure } = inventoryData;
	const { tours } = pricing;
	const isSingleTime = isSingleTimeProduct(inventoryStructure);
	const isSingleDate = isSingleDateProduct(inventoryStructure);
	const hasSingleTour = isSingleTourProduct(inventoryStructure);
	const firstTour = tours?.[0];
	let isMultiTourSingleAvailability = false;
	if (selectedDate && selectedTime && !isPriceFetchInProgress) {
		const variantList = getVariantList(pricing, selectedDate, selectedTime);
		isMultiTourSingleAvailability =
			!hasSingleTour &&
			variantList &&
			variantList.length === 1 &&
			variantList[0].isAvailable;
	}

	const onCheckoutClick = (
		tourId: string,
		variantId: string,
		selectedTime: string,
		selectedDate: string,
	) => {
		const { query, pathname, asPath } = router;
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const currentStage = getCurrentBookingStage(location);
		const stage =
			currentStage === BOOKING_FLOW_STAGE.SEATMAP_SELECT
				? BOOKING_FLOW_STAGE.SEATMAP_VARIANT
				: BOOKING_FLOW_STAGE.CHECKOUT;
		if (
			!selectedTime ||
			!validateTimeSelection(pricing, selectedDate, selectedTime)
		) {
			toggleHighlightTimeSelection(true);
			return;
		}

		if (selectedTime === FLEXIBLE_START_TIME) {
			// Is Single Time Single Tour and Flexi product
			// select the first available time.

			const { startTime } = getFirstSlotForSelectedTour({
				pricing,
				selectedDate,
				tourId,
			});

			setSlot({
				id,
				time: startTime,
				pricing,
				tourId: parseInt(tourId),
			});
			setBookingTour(
				{ id, tourId: parseInt(tourId), defaultSelection: true },
				false,
			);
		} else {
			setSlot({
				id,
				time: selectedTime,
				pricing,
				tourId: parseInt(tourId),
			});
			setBookingTour(
				{ id, tourId: parseInt(tourId), defaultSelection: true },
				false,
			);
		}
		setBookingVariant({
			id,
			variantId: parseInt(variantId),
			defaultSelection: true,
		});

		bookingFlowPush({
			id,
			lang: languageCode,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId,
			variantId,
			couponCode,
		});
	};

	const onClosestAvailableClick = () => {
		toggleDateChangeBanner(true);
	};

	const closeDateChangeBanner = () => {
		toggleDateChangeBanner(false);
	};
	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;
	return (
		<div className='desktop-select-screen-page-container'>
			<BookingFlowHeader />
			<SelectScreenWrapper
				hasBookPageInstructions={hasBookPageInstructions}
				showPromoBanner={showPromoBanner}
			>
				<Conditional if={showPromoBanner}>
					<PromoBanner
						bannerNotification={strings.CPCD_PROMO_CODE_APPLIED}
						onClickCloseBanner={closePromoBanner}
					/>
				</Conditional>
				<Section>
					{hasBookPageInstructions && (
						// @ts-expect-error TS(2741): Property 'id' is missing in type '{ markdown: any;... Remove this comment to see the full error message
						<BookPageBanner
							markdown={bookPageInstructions}
							showPromoBanner={showPromoBanner}
						/>
					)}

					<Conditional if={!isOpenDated}>
						<TextBlock
							as='div'
							color={colors.GREY_DS.G2}
							className='block'
							typeSetLabel={TYPE_LABELS.HEADING_SMALL}
						>
							{isSingleTime && isSingleDate
								? strings.VP_TITLE_DATE
								: strings.VP_TITLE_SELECT_DATE}
						</TextBlock>

						{/* @ts-expect-error TS(2739): Type '{ inventoryData: any; id: string | undefined... Remove this comment to see the full error message */}
						<DateListWrapper
							inventoryData={inventoryData}
							id={id}
							calendarOpenByDefault={isLtt && !selectedDate}
							isLtt={isLtt}
						/>
					</Conditional>
				</Section>

				<Conditional
					if={!hasSingleTour && !isMultiTourSingleAvailability}
				>
					<Section>
						<Conditional if={showDateChangeBanner}>
							<InfoBanner>
								<InfoIcon />
								<LSpan className='block'>
									{strings.VP_DATE_CHANGED}{' '}
									<b>
										{dayjs(selectedDate).format('MMMM Do')}
									</b>
								</LSpan>
								<CloseMin
									className={'close-icon'}
									onClick={closeDateChangeBanner}
								/>
							</InfoBanner>
						</Conditional>

						<Conditional if={!preSelectFirstAvailableTour}>
							<TitlePillWrapper>
								<TextBlock
									as='div'
									color={colors.GREY_DS.G2}
									className='block'
									typeSetLabel={TYPE_LABELS.HEADING_SMALL}
								>
									{strings.VP_TITLE_SELECT_PREFERENCE}
								</TextBlock>

								<Conditional if={dateUpdated}>
									<Pill
										// @ts-expect-error TS(2769): No overload matches this call.
										ref={pillRef}
										className='pointing-finger'
									>
										<PointFinger />
										<TextBlock
											as='div'
											color={colors.GREY_DS.G2}
											className='block'
											typeSetLabel={
												TYPE_LABELS.UI_LABEL_REGULAR_HEAVY
											}
										>
											{strings.HERE}
										</TextBlock>
									</Pill>
								</Conditional>
							</TitlePillWrapper>
							<TourWrapper
								// @ts-expect-error TS(2322): Type '{ id: string | undefined; onClosestAvailable... Remove this comment to see the full error message
								id={id}
								onClosestAvailableClick={
									onClosestAvailableClick
								}
								onTourItemClick={onTourItemClick}
								isOpenDated={isOpenDated}
							/>
						</Conditional>
					</Section>
				</Conditional>

				<Conditional if={isPriceFetchInProgress}>
					<PageLoader />
				</Conditional>

				<Conditional
					if={
						(isSingleDate ||
							hasSingleTour ||
							!!selectedVariantId) &&
						!(isSingleTime && isSingleDate) &&
						!isOpenDated
					}
				>
					<Section>
						<TimeListWrapper
							id={id}
							tourId={selectedTourId}
							isMultiTourSingleAvailability={
								isMultiTourSingleAvailability
							}
							shouldAutoScroll={autoScrollTimeEl}
							highlight={highlightTimeSelection}
							isTimeDropdownOpen={isTimeDropdownOpen}
							setDefaultOpen={setIsTimeDropdownOpen}
						/>
					</Section>
				</Conditional>
				<TourSelectionBar
					id={id}
					selectedTourId={
						hasSingleTour ? firstTour?.id : selectedTourId
					}
					selectedDate={selectedDate}
					isSingleTour={hasSingleTour}
					selectedTime={selectedTime}
					isSingleTime={isSingleTime}
					displaySelection={
						bookingFlowType !== BOOKING_FLOW_TYPE.SEATMAP
					}
					selectedDateFormat={'ddd, MMM DD'}
					onClick={() =>
						onCheckoutClick(
							hasSingleTour ? firstTour?.id : selectedTourId,
							hasSingleTour
								? firstTour?.variantId
								: selectedVariantId,
							selectedTime,
							selectedDate,
						)
					}
				/>
				<LivePriceBanner />
			</SelectScreenWrapper>

			<ImageModal
				onClose={() => {
					toggleExitIntentPopup(false);
				}}
				onBodyClick={() => {
					copyTextToClipboard(
						exitIntentPopupData.couponCode,
						'Coupon code copied!',
					);
					toggleExitIntentPopup(false);
				}}
				isOpen={isExitIntentPopupOpen}
				imageUrl={exitIntentPopupData.imageUrl}
			/>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const pricing = getPricing(state, id);
	const inventoryData = getCalendarInventories(state, id);
	const product = getProduct(state, id);
	const booking = getBooking(state, id);
	const tourId = getSelectedTourId(state, id);
	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	const { couponCode } = ownProps.router.query;
	const hsid = getSandboxID(state);
	const flowType = getProductFlowType(product);
	const host = getHost(state);
	const domainConfig = getDomainConfig(state);

	return {
		id,
		pricing,
		inventoryData,
		product,
		booking,
		tourId,
		languageCode: getCurrentLanguageCode(state),
		isPriceFetchInProgress,
		promoCode: couponCode,
		hsid,
		flowType,
		domainConfig,
		host,
	};
};

const mapDispatchToProps = {
	setSlot: setBookingSlot,
	setBookingTour: setBookingTourId,
	setTime: setBookingTime,
	setBookingVariant: setBookingVariantId,
	clearTimeSelection: setBookingTime,
	changeBookingDate: setBookingDate,
	onFetchCheckoutMetadata: fetchCheckoutMetadata,
};

const SelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectScreen),
);

export default SelectPage;
