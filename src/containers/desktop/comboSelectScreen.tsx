import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Banner, Box, Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';
import type { TToastType } from 'Components/common/notify';
import { notify } from 'Components/common/notify';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import { BookingItineraryCard } from 'Components/desktop/bookingItineraryCard/bookingItineraryCard';
import TourDetailsSelection from 'Components/desktop/tourDetailsSelection';

import { useLiveInventorySupport } from 'Hooks/useLiveInventorySupport';
import {
	trackBookingFlowCTAClick,
	trackEvent,
	trackPageLoaded,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoutes,
	getCheckoutMetadataRequestObject,
	getToursForLiveInventoryCheck,
	setNewUserFieldsToStore,
} from 'Utils/bookingFlowUtils';
import {
	getTourSelectionState,
	getUnchosenTours,
	triggerSelectPageEvents,
} from 'Utils/bookingUtils';
import {
	getCurrency,
	getPricePayable,
	validateComboEqualSelection,
	validateComboPaxRatio,
} from 'Utils/breakupUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { formatPrice } from 'Utils/gen';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getBookPageInstructions } from 'Utils/productUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import {
	getQueryObjectFromUrl,
	getSanitizedTourPaxQuery,
	pushPageQuery,
	removePageQuery,
	replacePageQuery,
} from 'Utils/urlUtils';
import { validateTourPaxSelections } from 'Utils/validationUtils';

import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import { resetBookingStore, setBookingVariantId } from 'Actions/booking';

import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	HSID_DEFAULT_VALUE,
	NOTIFY_TOAST_TYPES,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

const ComboSelectScreenWrapper = styled.div``;

const PageWrapper = styled.div`
	width: 75rem;
	margin: 0 auto;
	display: flex;
`;

const TourSelections = styled.div`
	margin: ${({
		// @ts-expect-error TS(2339): Property 'hasBookPageInstructions' does not exist ... Remove this comment to see the full error message
		hasBookPageInstructions,
	}) => (hasBookPageInstructions ? '2.5rem 0 1.25rem' : '2rem 0 1.25rem')};
`;

const NextButtonContainer = styled.div<{ $allTourDatesSelected?: boolean }>`
	display: ${({ $allTourDatesSelected }) =>
		$allTourDatesSelected ? 'block' : 'none'};
	width: 25rem;
`;

const SidebarWrapper = styled.div`
	width: 100%;
	margin-top: 2rem;
	margin-left: 1.5rem;
`;

const TotalPayable = styled.div<{ $allTourDatesSelected?: boolean }>`
	display: ${({ $allTourDatesSelected }) =>
		$allTourDatesSelected ? 'block' : 'none'};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	font-family: ${fonts.HALYARD.DISPLAY};
	margin-bottom: 3rem;
`;

const ComboSelectScreen = () => {
	const dispatch = useDispatch();
	const router = useRouter();
	const { id, couponCode } = router.query as Record<string, string>;
	const [pageLoadTracked, setPageLoaded] = useState(false);
	const [showLiveInventoryPopup, toggleLiveInventoryPopup] = useState(false);

	const {
		pricing,
		product,
		booking,
		breakup,
		domainConfig,
		checkoutMetadata,
		selectedVariantId,
		hsid,
	} = useSelector(state => ({
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		booking: getBooking(state, id),
		breakup: getBreakup(state),
		host: getHost(state),
		hsid: getSandboxID(state),
		domainConfig: getDomainConfig(state),
		selectedVariantId: getSelectedVariantId(state, id),
		checkoutMetadata: getCheckoutMetadataById({
			state,
			id,
		}),
	}));

	const { liveInventoryCheck } = product;
	const { tourIds } = pricing;
	const tourSelections = booking?.comboSelections;
	let unchosenTourDateIndexes: number[] = [];

	if (tourSelections) {
		unchosenTourDateIndexes = getUnchosenTours(tourIds, tourSelections);
	}

	const [showPromoBanner, setShowPromoBanner] = useState(!!couponCode);
	const closePromoBanner = () => {
		setShowPromoBanner(false);
	};
	const onLiveInventoryModalClose = () => toggleLiveInventoryPopup(false);
	const [displayDateErrorMessage, setDisplayDateErrorMessage] =
		useState(false);
	const scrollRef = useRef<HTMLDivElement[]>([]);
	const {
		isLiveInventoryCheckInProgress,
		requestLiveInventoryCheckByProduct,
		fetchNonCachedInventoryForCombos,
		trackLiveInventoryEvent,
	} = useLiveInventorySupport({
		tourGroupId: id,
	});

	const scrollToTour = (tourIndex: number) => {
		if (scrollRef.current) {
			scrollRef.current[tourIndex].scrollIntoView?.({
				behavior: 'smooth',
			});
		}
	};

	useLayoutEffect(() => {
		const { navigateToStep } = Router.query;
		if (navigateToStep) scrollToTour(Number(navigateToStep));
	}, []);

	useEffect(() => {
		const checkoutMetadatRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		dispatch(fetchCheckoutMetadata({ ...checkoutMetadatRequestObject }));
	}, [booking, pricing]);

	useEffect(() => {
		removePageQuery(QUERY_PARAM.EDIT_VARIANT_ID);
	}, []);

	const showOriginalPriceAsPrimary = useMemo(() => {
		if (!hsid || hsid === HSID_DEFAULT_VALUE) return false;
		return (
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.COMBO_SCRATCH_PRICE_EXPERIMENT,
				hsid,
			) === VARIANTS.TREATMENT
		);
	}, [hsid]);

	useEffect(() => {
		if (!pricing || !product || !booking) return;

		setPageLoaded(true);

		if (!pageLoadTracked)
			trackPageLoaded({
				pageType: PAGE_TYPE.SELECT,
				'Flow Type': ANALYTICS_FLOW_TYPE.COMBO,
			});
	}, [pricing, product, booking, pageLoadTracked]);

	useEffect(() => {
		if (!pricing || !product) return;

		const { listingPrice, livePricingSupported } = product;

		if (!listingPrice) return;

		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;

		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		triggerSelectPageEvents({
			flowType,
			finalPrice,
			currencyCode,
			toursCount,
			id,
			hasCurrencyParam: router.query?.currencyCode,
			mbName,
			isLivePricingEnabled,
		});
	}, [pricing, product]);

	if (!pricing || !product || !booking) {
		return <BrandLoader isLoading />;
	}

	// early return if tour details section is not ready.
	if (!pricing?.sortedInventoryDatesByTour?.[tourIds?.[0]]?.length)
		return <BrandLoader isLoading />;

	let totalPayable;
	if (breakup) {
		totalPayable = formatPrice(
			getPricePayable(breakup),
			getCurrency(breakup),
		);
	}

	const hasInvalidSelections = () => {
		return Object.keys(tourSelections || {}).some((tourId: any) => {
			const selectionState = getTourSelectionState(booking, tourId);

			if (!selectionState) return true;

			const { tourSelectionMap, tourGroupSize } = selectionState;
			return !validateTourPaxSelections(tourSelectionMap, tourGroupSize);
		});
	};

	const handleNextClick = async () => {
		trackBookingFlowCTAClick({
			label: EN.PROCEED_TO_PAYMENT,
			tgid: id,
			flowType: getAnalyticsFlowType(product),
		});

		if (unchosenTourDateIndexes.length) {
			setDisplayDateErrorMessage(true);
			scrollToTour(unchosenTourDateIndexes?.[0]);
			trackEvent({
				eventName: 'Error Viewed',
				'Error Message': 'Date not selected',
			});
			return;
		}

		for (const tourId of tourIds) {
			const comboSelections = booking?.comboSelections?.[tourId];
			if (!comboSelections?.selectedTourTime) {
				notify.show({
					text: strings.HOHO.SELECT_TIMESLOT_TO_CONTINUE,
					type: NOTIFY_TOAST_TYPES.ERROR as TToastType,
					timeout: 5000,
				});
				const tourIndex = tourIds.indexOf(tourId);
				scrollToTour(tourIndex);
				return;
			}
		}

		if (hasInvalidSelections()) {
			notify.show({
				text: strings.CP_VALIDATION_TEXT.SINGULAR,
				type: NOTIFY_TOAST_TYPES.ERROR as TToastType,
				timeout: 5000,
			});
			return;
		}

		if (Number(id) === 15698 || Number(id) === 34020) {
			const hasBothToursEqualPaxSelction = validateComboEqualSelection(
				booking,
				pricing,
			);

			if (!hasBothToursEqualPaxSelction) {
				return notify.show({
					text: strings.COMBOS_EQUAL_PAX_ERROR,
					type: NOTIFY_TOAST_TYPES.ERROR as TToastType,
					timeout: 5000,
				});
			}
		}

		const validatedPaxRatio = validateComboPaxRatio(booking);
		if (validatedPaxRatio) {
			const { minPax, maxPax, delta, tourId } = validatedPaxRatio;
			notify.show({
				text: strings.formatString(
					strings.CP_PAX_RATIO_VALIDATION_TEXT,
					minPax + delta,
				),
				type: NOTIFY_TOAST_TYPES.ERROR as TToastType,
				timeout: 10000,
				trackProps: {
					minPax,
					maxPax,
					'Error Message': 'Combo pax ratio error',
				},
			});
			document.querySelector(`.pax-selection-${tourId}`)?.scrollIntoView({
				behavior: 'smooth',
				block: 'end',
			});
			return;
		}

		if (liveInventoryCheck) {
			const tours = getToursForLiveInventoryCheck({
				tourIds,
				booking,
				pricing,
			});

			const shouldUpdateInventory =
				await requestLiveInventoryCheckByProduct(tours);

			if (shouldUpdateInventory) {
				window?.scrollTo({
					top: 0,
					left: 0,
					behavior: 'smooth',
				});
				toggleLiveInventoryPopup(true);
				trackLiveInventoryEvent({ tourIds });
				replacePageQuery({}, false, {});
				dispatch(resetBookingStore({ id }));
				if (selectedVariantId) {
					dispatch(
						setBookingVariantId(
							{
								id,
								variantId: selectedVariantId,
							},
							false,
						),
					);

					pushPageQuery({ variantId: selectedVariantId }, false, {});
				}

				return fetchNonCachedInventoryForCombos({
					tours,
					tourIds,
					variantId: selectedVariantId,
				});
			}
		}

		const url = window?.location.href || Router.asPath;
		const currentQuery = getQueryObjectFromUrl(url);

		// Revalidate  and set user fields based on final selection
		tourIds.forEach((tourId: string) =>
			setNewUserFieldsToStore({
				dispatch,
				pricing,
				booking,
				tourId,
				id,
			}),
		);

		const query = tourIds.reduce((query: any, tourId: any) => {
			const selectionState = getTourSelectionState(booking, tourId);

			if (!selectionState) return query;

			const {
				selectedTourDate,
				selectedTourTime,
				tourSelectionMap,
				tourGroupSize,
			} = selectionState;
			const dateQueryParam = `${[QUERY_PARAM.DATE]}.${tourId}`;
			const timeQueryParam = `${[QUERY_PARAM.TIME]}.${tourId}`;
			const people = {
				selectionMap: tourSelectionMap,
				groupSize: tourGroupSize,
			};

			return {
				...query,
				[dateQueryParam]: selectedTourDate,
				[timeQueryParam]: selectedTourTime,
				...getSanitizedTourPaxQuery(people, tourId),
			};
		}, currentQuery);
		const { lang } = Router.query;
		const {
			calculatedRoute: checkoutLink,
			calculatedPagesRoute: checkoutRoute,
			// @ts-expect-error TS(2345): Argument of type '{ id: any; lang: string | string... Remove this comment to see the full error message
		} = getBookingFlowRoutes({
			id,
			lang,
			query,
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
		});
		Router.push(checkoutRoute, checkoutLink);
	};

	const tourLevelSelections = tourIds.map((tourId: any, index: any) => (
		<TourDetailsSelection
			id={id}
			tourId={tourId}
			key={tourId}
			pricing={pricing}
			tourIndex={index}
			booking={booking}
			paxSelectionInfo={getPaxSelectionDataByTourId({
				checkoutMetadata,
				tourId,
			})}
			scrollRef={scrollRef}
			displayDateErrorMessage={displayDateErrorMessage}
			unchosenTourDateIndexes={unchosenTourDateIndexes}
			showOriginalPriceAsPrimary={showOriginalPriceAsPrimary}
		/>
	));

	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;

	return (
		<>
			<ComboSelectScreenWrapper>
				<BookingFlowHeader />
				<PageWrapper>
					<div>
						{hasBookPageInstructions && (
							<Box
								className={css({
									marginTop: 'space.32',
								})}
							>
								<Banner
									variant='default'
									icon={true}
									content={
										<ReactMarkdownRenderer
											markdown={bookPageInstructions}
											addOnlyListStyles
										/>
									}
									size='large'
									title={strings.IMPORTANT_INFORMATION}
								/>
							</Box>
						)}

						<TourSelections
							// @ts-expect-error TS(2769): No overload matches this call.
							hasBookPageInstructions={hasBookPageInstructions}
						>
							<Conditional if={showPromoBanner}>
								<PromoBanner
									bannerNotification={
										strings.CPCD_PROMO_CODE_APPLIED
									}
									isComboSelectScreen={true}
									onClickCloseBanner={closePromoBanner}
								/>
							</Conditional>
							{tourLevelSelections}

							<Conditional if={totalPayable}>
								<TotalPayable
									$allTourDatesSelected={
										!unchosenTourDateIndexes.length
									}
									data-qa-marker='total-payable'
								>
									{strings.CP_TOTAL_PAYABLE}: {totalPayable}
								</TotalPayable>
							</Conditional>
							<NextButtonContainer
								$allTourDatesSelected={
									!unchosenTourDateIndexes.length
								}
								data-qa-marker='next-button'
							>
								<Button
									as={'button'}
									onClick={handleNextClick}
									primaryText={strings.NEXT}
									state={
										isLiveInventoryCheckInProgress
											? 'loading'
											: 'default'
									}
									data-qa-marker='next'
									data-qa-id='next'
								/>
							</NextButtonContainer>
						</TourSelections>
					</div>
					<SidebarWrapper>
						<BookingItineraryCard
							id={id}
							onBookNowClick={handleNextClick}
							bookButtonText={strings.NEXT}
							isOnSelectPage
							bookingStatus={''}
							minNumberofPax={0}
							scrollToTour={scrollToTour}
							unchosenTourDateIndexes={unchosenTourDateIndexes}
							showComboDiscountApplicationBanner={
								showOriginalPriceAsPrimary
							}
							clickToActionLoadingState={
								isLiveInventoryCheckInProgress
							}
						/>
					</SidebarWrapper>
				</PageWrapper>
			</ComboSelectScreenWrapper>
			<Conditional if={showLiveInventoryPopup}>
				<LiveInventoryModal
					onClick={onLiveInventoryModalClose}
					onClose={onLiveInventoryModalClose}
				/>
			</Conditional>
		</>
	);
};

export default ComboSelectScreen;
