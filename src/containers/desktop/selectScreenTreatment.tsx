import React, { useEffect } from 'react';
import { connect } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { PaxSelectionSection } from 'Containers/common/paxSelectionSection';
import VariantCardList from 'Containers/common/variantCardList';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import TimeListWrapper from 'Containers/desktop/TimeList/timeList';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import DateListWrapper from 'Components/common/dateListWrapper';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import ImageModal from 'Components/desktop/imageModal';

import { CloseMin, InfoIcon } from 'Assets/svg/selectScreen';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import {
	trackBookingFlowCTAClick,
	trackEvent,
	trackPageLoaded,
} from 'Utils/analytics';
import {
	bookingFlowPush,
	getAnalyticsFlowType,
	getCurrentBookingStage,
	getFirstSlotForSelectedTour,
	hasSingleTimeSlot,
	isSingleDateProduct,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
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
	getFirstAvailableTour,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrentLanguageCode,
	getHost,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedTourId,
} from 'Utils/stateUtils';
import { getVariantList } from 'Utils/tourUtils';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';

import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	PAGE_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import BookingCardCheckout from './bookingCardCheckout';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

const Section = styled.div`
	display: grid;
	grid-row-gap: 2rem;
	max-width: 47.6875rem;

	&.hidden-element {
		display: none;
	}

	&:empty {
		display: none;
	}
`;

const SelectScreenWrapper = styled.div`
	display: grid;
	grid-row-gap: 3.75rem;

	.instructions-banner {
		margin-bottom: 0.5rem;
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
	column-gap: 0.75rem;
`;

const Pill = styled.div`
	border-radius: 2.25rem;
	display: grid;
	align-items: center;
	width: max-content;
	padding: 0.375rem 0.625rem 0.375rem 0.5rem;
	grid-template-columns: 0.75rem auto;
	justify-content: left;
	column-gap: 0.25rem;
	background: ${colors.JOY_MUSTARD_LIGHT};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};

	&.nudge {
		animation: nudge alternate 50ms 3.5;
	}

	svg {
		height: 0.75rem;
		width: 0.75rem;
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
	grid-template-columns: 1.25rem auto 1rem;
	margin-bottom: -0.5rem;
	grid-column-gap: 0.25rem;
	align-items: center;
	background-color: ${colors.FADED_PALE};
	color: ${colors.GREY_DS.G2};
	padding: 0.75rem;
	padding-right: 0.875rem;
	border-radius: 0.25rem;

	svg {
		height: 1.25rem;
		width: 1.25rem;

		path {
			stroke: ${colors.JOY_MUSTARD_3};
		}
	}

	svg.close-icon {
		cursor: pointer;
		height: 1rem;
		width: 1rem;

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

const SidebarWrapper = styled.div`
	width: 100%;
	margin-top: 2rem;
	background-color: ${colors.BRAND_COLORS.WHITE};
`;

const PageWrapper = styled.div<{
	hasBookPageInstructions?: boolean;
	showPromoBanner?: boolean;
}>`
	max-width: 75rem;
	margin: 0 auto;
	display: grid;
	grid-template-columns: 52.25rem 22.75rem;

	max-width: 75rem;
	margin: ${({ hasBookPageInstructions, showPromoBanner }) =>
		hasBookPageInstructions || showPromoBanner
			? '0 auto 2rem'
			: '2rem auto'};
`;

const CTAWrapper = styled.div`
	display: flex;
	padding-bottom: 1.25rem;
`;

const Button = styled.button`
	background-color: ${colors.PURPS};
	display: flex;
	padding: 0.75rem 3.125rem;
	width: 23.9375rem;
	height: fit-content;
	align-self: center;
	justify-content: center;
	border-radius: 0.5rem;
	cursor: pointer;

	&:disabled {
		background-color: ${colors.GREY_DS.G5};
	}

	.button-text {
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	}
`;

type SelectScreenProps = {
	id?: string;
	params: any;
	product?: any;
	pricing?: any;
	inventoryData?: any;
	booking?: any;
	setTime: (...args: any[]) => any;
	router?: any;
	setBookingVariant?: any;
	setBookingTour?: any;
	languageCode?: any;
	setSlot?: any;
	changeBookingDate?: any;
	changeTimeSelection?: any;
	isPriceFetchInProgress?: any;
	preSelectFirstAvailableTour?: any;
	hsid?: any;
	host?: any;
};

const SelectScreen = ({
	id,
	params,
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
	changeBookingDate,
	changeTimeSelection,
	isPriceFetchInProgress,
	preSelectFirstAvailableTour,
	hsid,
	host,
}: SelectScreenProps) => {
	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		selectionMap,
		groupSize,
	} = booking;
	const people = { groupSize, selectionMap };
	const { couponCode } = router.query;
	const [isExitIntentPopupOpen, toggleExitIntentPopup] =
		React.useState(false);
	const [showDateChangedBanner, toggleDateChangedBanner] =
		React.useState(false);
	const [showPromoBanner, setShowPromoBanner] = React.useState(!!couponCode);
	const [isTimeDropdownOpen, setIsTimeDropdownOpen] = React.useState(false);
	const [isFirstRender, setIsFirstRender] = React.useState(true);

	const [highlightTimeSelection, toggleHighlightTimeSelection] =
		React.useState(false);
	const [pageLoadTracked, setPageLoaded] = React.useState(false);
	const [autoScrollTimeEl, toggleAutoScrollTimeEl] = React.useState(false);
	const [isExperimentTracked, setExperimentTracked] = React.useState(false);
	const exitIntentPopupData = getExitIntentPopupData();
	const { inventoryMap } = inventoryData;
	const { tours } = pricing;
	const isSingleTime = hasSingleTimeSlot(
		inventoryMap,
		selectedDate,
		selectedTourId,
	);
	const isSingleDate = isSingleDateProduct(inventoryMap);
	const hasSingleVariant = !hasMultipleAvailableVariants(product);
	const firstTour = getFirstAvailableTour({ pricing, selectedDate });
	const selectedTourMinPax =
		tours?.find((t: any) => t.id === selectedTourId)?.minPax ?? 0;

	const preSelectChoices = () => {
		const firstAvailableTour = getFirstAvailableTour({
			pricing,
			selectedDate,
		});
		if (firstAvailableTour) {
			const {
				id: tourId,
				variantId,
				scheduleInventory: { startTime },
			} = firstAvailableTour;
			setBookingTour({ id: id, tourId: Number(tourId) });
			setBookingVariant({
				id: id,
				variantId: variantId,
				defaultSelection: true,
			});
			const { inventoryMap } = inventoryData;
			const isSingleTimeSlot =
				pricing?.inventoryMapByTourDate?.[Number(tourId)]?.[
					selectedDate
				]?.length === 1;
			if (
				!(
					isSingleDateProduct(inventoryMap) ||
					!hasMultipleAvailableVariants(product) ||
					hasSingleTimeSlot(
						inventoryMap,
						selectedDate,
						selectedTourId,
					) ||
					isSingleTimeSlot
				)
			) {
				changeTimeSelection({ id: id, time: null });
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
		const flowType = getAnalyticsFlowType(product);
		const { tours } = pricing;
		const toursCount = tours?.length;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		if (
			!selectedTourId &&
			!hasMultipleAvailableVariants(product) &&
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
		const { inventoryMap } = inventoryData;
		if (
			!(
				isSingleDateProduct(inventoryMap) ||
				!hasMultipleAvailableVariants(product) ||
				hasSingleTimeSlot(inventoryMap, selectedDate, selectedTourId)
			)
		)
			changeTimeSelection({ id, time: null });
	}, [changeTimeSelection, id, selectedDate, inventoryData]);

	useDidUpdateEffect(() => {
		// Clear time selection every time the selected date, tour or variant changes and more than one time slots available
		const { inventoryMapByTourDate } = pricing;
		if (
			selectedTourId &&
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate]?.length >
				1 &&
			!isFirstRender
		) {
			changeTimeSelection({ id, time: null });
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
		if (!selectedTime) {
			if (preSelectFirstAvailableTour) preSelectChoices();
		}
	}, [selectedTime]);

	React.useEffect(() => {
		if (pricing) {
			const { inventoryMap } = inventoryData;
			const { tours, inventoryMapByTourDate } = pricing;
			const hasSingleVariant = tours.length === 1;
			const firstTour = getFirstAvailableTour({ pricing, selectedDate });

			const defaultInventory = getAvailableInventory(
				{ date: selectedDate },
				pricing,
			);

			const availableSingleTourSlots = hasSingleVariant
				? inventoryMapByTourDate?.[firstTour?.id]?.[selectedDate]
				: [];
			const hasSingleVariantSingleTimeSlot = hasSingleVariant
				? availableSingleTourSlots?.length === 1
				: false;
			if (preSelectFirstAvailableTour) preSelectChoices();

			// Auto select time if single time slot + current selected time is not valid for date selection.
			if (
				hasSingleVariantSingleTimeSlot &&
				!availableSingleTourSlots.find(
					(slot: any) => slot.startTime === selectedTime,
				)
			) {
				if (defaultInventory) {
					setDefaultTime(id, pricing, defaultInventory);
				}
			}

			if (
				!selectedTime &&
				isSingleDateProduct(inventoryMap) &&
				!hasMultipleAvailableVariants(product)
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
		if (!pricing || !product || isPriceFetchInProgress) return;
		setPageLoaded(true);
		if (preSelectFirstAvailableTour) preSelectChoices();
		if (!pageLoadTracked)
			trackPageLoaded({
				pageType: PAGE_TYPE.SELECT,
				'Flow Type': getAnalyticsFlowType(product),
			});
	}, [pageLoadTracked, pricing, product]);

	useEffect(() => {
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (selectedDate && selectedTime && selectedTourId) {
			setSlot({
				id,
				tourId: selectedTourId,
				time: selectedTime,
				pricing,
			});
		}
	}, [booking.selectedTime, booking.selectedDate, booking.selectedTourId]);

	React.useEffect(() => {
		if (
			hsid === '' ||
			!isWhitelabel({ host }) ||
			product?.flowType !== BOOKING_FLOW_TYPE.NORMAL ||
			isExperimentTracked
		)
			return;

		if (!isExperimentTracked) {
			setExperimentTracked(true);
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SELECT_SCREEN_PAX,
				hsid,
			);
		}
	}, [hsid]);

	if (!pricing || !product) return <PageLoader />;

	const closePromoBanner = () => {
		setShowPromoBanner(false);
	};

	let isMultiVariantSingleAvailability = false;
	if (selectedDate && selectedTime && !isPriceFetchInProgress) {
		const variantList = getVariantList(pricing, selectedDate, selectedTime);
		isMultiVariantSingleAvailability =
			!hasSingleVariant &&
			variantList &&
			variantList.length === 1 &&
			variantList[0].isAvailable;
	}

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

	const onBookingSummaryCardMount = () => {
		// delay pushing the event to ensure it fires after Experiment Viewed.
		setTimeout(() => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.SELECT_SCREEN_PAX,
				[ANALYTICS_PROPERTIES.COMPONENT_NAME]: 'Itinerary Card',
			});
		}, 100);
	};

	const onCheckoutClick = (
		tourId: any,
		variantId: any,
		selectedTime: any,
		selectedDate: any,
		people: any,
	) => {
		const { query, pathname, asPath } = router;
		const pax = getSanitizedPaxQuery(people);
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const currentStage = getCurrentBookingStage(location);
		const flowType = getAnalyticsFlowType(product);

		trackBookingFlowCTAClick({
			label: 'Proceed',
			tgid: id,
			flowType,
		});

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
				people,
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
				people,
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
			pax,
		});
	};

	const onClosestAvailableClick = () => {
		toggleDateChangedBanner(true);
	};

	const closeDateChangedBanner = () => {
		toggleDateChangedBanner(false);
	};

	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;

	const areSelectionsValid = () => {
		const selectedPaxCount = Object.values(selectionMap ?? {}).reduce(
			(people, total) => (total as any) + (people as any),
			0,
		);
		const isSelectionValid =
			selectedDate &&
			selectedTime &&
			selectedTourId &&
			Object.keys(selectionMap ?? {}).length;
		return (
			isSelectionValid && (selectedPaxCount as any) >= selectedTourMinPax
		);
	};

	return (
		<div className='desktop-select-screen-page-container'>
			<BookingFlowHeader />
			<PageWrapper
				hasBookPageInstructions={hasBookPageInstructions}
				showPromoBanner={showPromoBanner}
			>
				<SelectScreenWrapper>
					<Conditional if={showPromoBanner}>
						<PromoBanner
							bannerNotification={strings.CPCD_PROMO_CODE_APPLIED}
							onClickCloseBanner={closePromoBanner}
						/>
					</Conditional>
					<Section>
						{hasBookPageInstructions && (
							<BookPageBanner
								markdown={bookPageInstructions}
								showPromoBanner={showPromoBanner}
								id={undefined}
							/>
						)}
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
						<DateListWrapper
							inventoryData={inventoryData}
							id={id}
							lang={undefined}
							isComparisonTable={undefined}
							comparisonTableProductInfo={undefined}
							hidePrice={undefined}
							calendarOpenByDefault={undefined}
							closeDateChangedBanner={closeDateChangedBanner}
						/>
					</Section>

					<Conditional
						if={
							!hasSingleVariant &&
							!isMultiVariantSingleAvailability
						}
					>
						<Section>
							<Conditional if={showDateChangedBanner}>
								<InfoBanner>
									<InfoIcon />
									<LSpan className='block'>
										{strings.VP_DATE_CHANGED}{' '}
										<b>
											{dayjs(selectedDate).format(
												'MMMM Do',
											)}
										</b>
									</LSpan>
									<CloseMin
										className={'close-icon'}
										onClick={closeDateChangedBanner}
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
								</TitlePillWrapper>
								<VariantCardList
									id={id}
									product={product}
									pricing={pricing}
									onClosestAvailableClick={
										onClosestAvailableClick
									}
									toggleAutoScrollTimeEl={
										toggleAutoScrollTimeEl
									}
									params={params}
									onVariantChange={setBookingVariant}
									onTourClick={setBookingTour}
									onSlotSelect={setSlot}
									setClosestAvailableDate={changeBookingDate}
									setBookingTime={changeTimeSelection}
									selectedDate={selectedDate}
									selectedVariantId={selectedVariantId}
									inventoryData={inventoryData}
									isPriceFetchInProgress={
										isPriceFetchInProgress
									}
								/>
							</Conditional>
						</Section>
					</Conditional>

					<Conditional if={!pricing && isPriceFetchInProgress}>
						<PageLoader />
					</Conditional>

					<Conditional
						if={
							(isSingleDate ||
								hasSingleVariant ||
								!!selectedVariantId) &&
							!(isSingleTime && isSingleDate)
						}
					>
						<Section>
							<TimeListWrapper
								id={id}
								tourId={selectedTourId}
								isMultiVariantSingleAvailability={
									isMultiVariantSingleAvailability
								}
								shouldAutoScroll={autoScrollTimeEl}
								toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
								highlight={highlightTimeSelection}
								isTimeDropdownOpen={isTimeDropdownOpen}
								setDefaultOpen={setIsTimeDropdownOpen}
								disableAutoSelect
							/>
						</Section>
					</Conditional>

					<PaxSelectionSection />

					<Conditional
						if={selectedDate && selectedTime && selectedTourId}
					>
						<CTAWrapper>
							<Button
								// @ts-expect-error
								onClick={
									areSelectionsValid()
										? () =>
												onCheckoutClick(
													hasSingleVariant
														? firstTour?.id
														: selectedTourId,
													hasSingleVariant
														? firstTour?.variantId
														: selectedVariantId,
													selectedTime,
													selectedDate,
													people,
												)
										: null
								}
								disabled={!areSelectionsValid()}
							>
								<TextBlock
									typeSetLabel={TYPE_LABELS.BUTTON_BIG}
									className='block'
									color='white'
									weight='bold'
									style={{ whiteSpace: 'pre' }}
								>
									{strings.PROCEED}
								</TextBlock>
							</Button>
						</CTAWrapper>
					</Conditional>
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
				<SidebarWrapper>
					<BookingCardCheckout
						// @ts-expect-error
						onBookNowClick={
							areSelectionsValid()
								? () =>
										onCheckoutClick(
											hasSingleVariant
												? firstTour?.id
												: selectedTourId,
											hasSingleVariant
												? firstTour?.variantId
												: selectedVariantId,
											selectedTime,
											selectedDate,
											people,
										)
								: null
						}
						bookButtonText={strings.PROCEED}
						isOnSelectPage
						minNumberofPax={selectedTourMinPax}
						isPaxOnSelectPage
						onBookingSummaryCardMount={onBookingSummaryCardMount}
					/>
				</SidebarWrapper>
			</PageWrapper>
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
	const host = getHost(state);

	return {
		id,
		params: ownProps.router.query,
		pricing,
		inventoryData,
		product,
		booking,
		tourId,
		languageCode: getCurrentLanguageCode(state),
		isPriceFetchInProgress,
		promoCode: couponCode,
		hsid,
		host,
	};
};

const mapDispatchToProps = {
	setSlot: setBookingSlot,
	setBookingTour: setBookingTourId,
	setTime: setBookingTime,
	setBookingVariant: setBookingVariantId,
	changeBookingDate: setBookingDate,
	changeTimeSelection: setBookingTime,
};

const SelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectScreen),
);

export default SelectPage;
