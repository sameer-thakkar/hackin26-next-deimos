import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { noop } from 'lodash-es';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Button, Link } from '@headout/eevee';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import PriceBlock from 'Components/common/priceBlock';

import { TickSvg } from 'Assets/svg/selectScreen';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import {
	shouldTriggerScarcityBoosterExperiment,
	useScarcityBoosters,
} from 'Hooks/useScarcityBoosters';
import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import useWindowSize from 'Hooks/useWindowSize';
import { trackEvent } from 'Utils/analytics';
import {
	cleanupVariantInfo,
	getAdditionalProperty,
	getAnalyticsFlowType,
	getSelectedInventoryDiscount,
} from 'Utils/bookingFlowUtils';
import { getHumanReadableDate } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { checkIsDexVariant } from 'Utils/dex/dexUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getListingPrice } from 'Utils/pricingUtils';
import {
	getGuideProfilesExperimentBucket,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { isFreeGuidedTour } from 'Utils/tourUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchPricingForRange } from 'Thunks/pricing';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_TYPE,
	eligibleVariantIdsForGuideProfiles,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { TOUR_PROPERTY_TYPE } from 'Constants/sharedAirportTransfers';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { getTicketLabel } from '../airportTransfers/sharedTransfersSelectPage/classCards/utils';
import { DexVariantInsert } from '../dex/dexVariantInsert';
import { notify } from '../notify';
import { ReactMarkdownRenderer } from '../reactMarkdownRenderer';
import { VariantLevelBooster } from '../scarcityBoosters/VariantLevelBooster';

import VariantDescriptors from './variantDescriptors';

const GuideProfilesBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'GuideProfilesBanner' */ 'Components/common/GuideProfilesBanner'
		).then(m => m.GuideProfilesBanner),
	{
		ssr: false,
	},
);

const StyledVariantCardWrapper = styled.div<{
	hideBody: boolean;
	$isNewSelectPage: boolean;
	$isDexVariant?: boolean;
}>`
	padding: 1rem;
	padding-bottom: 1.25rem;
	position: relative;
	box-shadow: ${({ $isNewSelectPage }) =>
		$isNewSelectPage
			? `0px 0px 0px 1px ${colors.GREY.E2}, 0px 2px 6px -2px ${colors.GREY.E2}, 0px -4px 0px 0px rgba(226, 226, 226, 0.50) inset`
			: '0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1)'};
	border-radius: 0.75rem;
	${({ hideBody }) =>
		hideBody
			? 'display: flex; flex-direction: column'
			: 'display: grid; grid-template-rows: subgrid; grid-row-start: span 2'};
	align-content: start;
	&.default-auto-height {
		grid-template-rows: 1fr auto;
	}
	${({ $isDexVariant }) =>
		$isDexVariant &&
		`
		padding: 0;
		padding-bottom: 1rem;
	`}
`;

const PriceWrapper = styled.div<{ isAvailable?: boolean }>`
	${({ isAvailable }) => (isAvailable ? `` : `filter: grayscale(1);`)};

	.tour-scratch-price {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	}

	.tour-price {
		color: ${({ isAvailable }) =>
			isAvailable ? colors.GREY_DS.G2 : colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
`;

const ButtonWrapper = styled.div`
	width: auto;

	.tick-svg {
		width: 0.75rem;
		height: 0.75rem;
		transform: translateY(1px);
		path {
			stroke: ${colors.PURPS};
		}
	}
`;

const SoldoutText = styled.div`
	color: ${colors.GREY_DS.G2};
	text-transform: capitalize;
	margin-bottom: -0.25rem;
`;

const ClosestAvailableCTA = styled.div<{ $isInTitle?: boolean }>`
	cursor: pointer;
	div {
		display: flex;
		align-items: center;
		div {
			margin: 0;
		}
		svg {
			margin-top: 0.1875rem;
		}
	}
`;

const CardHead = styled.div<{
	$hideBody: boolean;
	$hasDescriptors: boolean;
	$isDexVariant?: boolean;
}>`
	display: grid;
	grid-template-rows: ${({ $hasDescriptors }) =>
		$hasDescriptors ? 'auto auto 1fr auto' : 'auto 1fr auto'};
	grid-row-gap: 1rem;
	flex-grow: ${({ $hideBody }) => $hideBody && 1};
	height: 100%;

	.variant-level-booster {
		position: absolute;
		top: -12px;
	}

	${({ $isDexVariant }) =>
		$isDexVariant &&
		`
		padding: 1rem 1rem 0 1rem;
	`}
`;

const PriceCTAWrapper = styled.div`
	display: grid;
	grid-row-gap: 1rem;
	align-self: end;
`;

const Body = styled.div<{ $showGuideProfiles: boolean }>`
	grid-row-gap: ${({ $showGuideProfiles }) =>
		$showGuideProfiles ? 0 : '1rem'};
	display: grid;
	align-items: start;
	height: max-content;
`;

const nextAvailableBoosterWrapperStyles = css({
	marginBottom: 'space.16',
});

type INextAvailableBoosterProps = {
	handleNonAvailableTour: () => void;
	closestAvailable: any;
	isInTitle?: boolean;
};

const NextAvailableBooster = ({
	handleNonAvailableTour,
	closestAvailable,
	isInTitle,
}: INextAvailableBoosterProps) => {
	const intl = useIntlAdapter();
	return (
		<ClosestAvailableCTA>
			<Link
				heavy={isInTitle}
				as='button'
				leadingIcon={
					<InfoCircle
						height={PlatformUtils.isDesktop() ? '1rem' : '0.75rem'}
						width={PlatformUtils.isDesktop() ? '1rem' : '0.75rem'}
					/>
				}
				linkType='oceanblue'
				size='small'
				text={`${
					closestAvailable?.isFutureDate
						? intl.t('NEXT_AVAILABLE')
						: intl.t('PREV_AVAILABLE')
				} ${dayjs(closestAvailable?.closestAvailableStrDate).format(
					'MMMM DD',
				)}`}
				onClick={handleNonAvailableTour}
			/>
		</ClosestAvailableCTA>
	);
};

const VariantCard = ({
	id,
	selectedDate,
	setClosestAvailableDate,
	closestAvailable,
	onClosestAvailableClick,
	tour,
	isAvailable,
	inventory,
	currency,
	tourId,
	variantId,
	onVariantCardClick,
	hasOtherPrices,
	scheduleInventory,
	isOpenDated,
	index,
	lang,
	hideVariantDetails = false,
	preventScroll = true,
	variantName,
	fetchInventory = true,
	toggleAutoScrollTimeEl,
	isPriceFetchInProgress,
	isSingleTime,
	filterType,
	isDesktop,
	toggleLoading,
	isNewSelectPage,
}: any) => {
	const intl = useIntlAdapter();
	const { variantInfo, variantName: name, productId } = tour || {};
	const finalVariantInfo = cleanupVariantInfo(variantInfo);
	const contentRef = useRef<HTMLDivElement | null>(null);
	const tourItemRef = useRef<HTMLDivElement | null>(null);
	const [isDraggingCardFromButton, setIsDraggingCardFromButton] =
		useState(false);
	const { showRnplDescriptor, trackingProperties } = useVariantDescriptors({
		tourId: tourId,
	});

	const shouldShowRnplStrip = isAvailable && showRnplDescriptor;
	const isDexVariant = checkIsDexVariant(variantId, tourId) && isAvailable;

	const { width: windowWidth } = useWindowSize();
	const showClosestAvailable =
		!isAvailable && !isOpenDated && closestAvailable?.closestAvailableDate;
	const [isVisibilityTracked, setTrackVisibility] = useState(false);
	const isFGT = isFreeGuidedTour(productId, tourId);

	const isOnScreen = useOnScreen({
		ref: tourItemRef,
		disconnectAfterOneIntersection: true,
	});

	const {
		showDateLevelLikelyToSellOutBooster,
		toursWithTopLevelLikelyToSellOut,
		toursWithTopLevelXTicketsLeft,
		currentTimeslotTicketsRemaining: {
			shouldShowTicketsRemainingBooster,
			remaining,
			tourId: currentTimeslotTourId,
		},
	} = useScarcityBoosters();

	const { selectedVariantId, pricing, product, hsid, flowType } =
		useAppSelector(state => {
			const selectedVariantId = getSelectedVariantId(state, id);
			const pricing = getPricing(state, id);
			const product = getProduct(state, id);
			const hsid = getSandboxID(state);
			const flowType = product?.flowType;

			return {
				selectedVariantId,
				pricing,
				product,
				hsid,
				flowType,
			};
		});

	const usingScarcityBoosters =
		isFGT ||
		(getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
			hsid,
			true,
		) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate }));

	const isSelected = selectedVariantId === variantId;

	useLayoutEffect(() => {
		// this effect sets the content height across all cards, to make
		// all cards consistent. at the time, i exhausted all CSS only methods.
		// default-auto-height className ensures clientHeight calculated is not contentHeight from prev render.
		if (
			CSS?.supports('grid-template-rows', 'subgrid') ||
			typeof window === 'undefined' ||
			!tourItemRef?.current
		)
			return;
		tourItemRef?.current?.classList?.add('default-auto-height');
		const prevMaxHeight =
			parseFloat(
				document.documentElement.style.getPropertyValue(
					'--tour-card-height',
				),
			) || 0;
		const currentHeight = contentRef.current
			?.clientHeight as unknown as number;

		if (currentHeight > prevMaxHeight)
			document.documentElement.style.setProperty(
				'--tour-card-height',
				`${currentHeight}px`,
			);
		tourItemRef?.current?.classList?.remove('default-auto-height');
	}, [contentRef, windowWidth, selectedDate]);

	const CTA_TEXT = isAvailable
		? isSelected
			? intl.t('SELECTED')
			: intl.t('CMN_SELECT').toLowerCase()
		: intl.t('NOT_AVAILABLE');

	useEffect(() => {
		if (!isVisibilityTracked && isOnScreen) {
			trackEvent({
				eventName: 'Tour Card Visible',
				[ANALYTICS_PROPERTIES.TID]: tourId,
				[ANALYTICS_PROPERTIES.VID]: variantId,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				...trackingProperties,
			});
			setTrackVisibility(true);
		}
	}, [isOnScreen]);

	useEffect(() => {
		const windowWidth =
			document.querySelector('body')?.getBoundingClientRect().width ?? 0;
		const { x: xPosition, width: cardWidth } =
			tourItemRef.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
		const shouldScroll =
			xPosition < 24 || windowWidth - 24 < xPosition + cardWidth;
		if (!isDesktop && isSelected && shouldScroll) {
			tourItemRef.current?.scrollIntoView({
				inline: 'center',
				behavior: 'instant',
			});
		}
	}, [selectedDate]);

	const onTourSelect = () => {
		if (isAvailable) {
			const { startDate, startTime } = scheduleInventory;
			if (isSelected) {
				onVariantCardClick({
					tourId: null,
					variantId: null,
					selectedDateFromCard: startDate,
					selectedTimeFromCard: null,
					shallow: true,
				});
			} else {
				onVariantCardClick({
					tourId: Number(tourId),
					variantId: variantId,
					selectedDateFromCard: startDate,
					selectedTimeFromCard: startTime,
					shallow: true,
				});
				if (toggleAutoScrollTimeEl) toggleAutoScrollTimeEl(true);
			}

			const discount = getSelectedInventoryDiscount({
				pricing,
				tourId: Number(tourId),
				date: startDate,
			});

			const getEntryTimeType = () => {
				const inventoryType = tour.inventoryType;
				if (inventoryType.startsWith('FLEXIBLE_START')) {
					return 'Flexible Time';
				}
				if (isSingleTime) {
					return 'Single Time';
				}
				return 'Fixed Time';
			};
			const tourFilter = getAdditionalProperty(tour, filterType)?.[0];

			let scarcityBoostersProperties: Record<string, string | number> =
				{};

			if (
				toursWithTopLevelLikelyToSellOut.length > 0 ||
				showDateLevelLikelyToSellOutBooster
			) {
				scarcityBoostersProperties = {
					[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE]:
						showDateLevelLikelyToSellOutBooster
							? 'Global Booster'
							: 'Variant Booster',
				};
			}
			if (toursWithTopLevelXTicketsLeft[tourId]) {
				scarcityBoostersProperties = {
					...scarcityBoostersProperties,
					[ANALYTICS_PROPERTIES.BOOSTER_LABEL]: 'Tickets Remaining',
					[ANALYTICS_PROPERTIES.TICKETS_LEFT]:
						toursWithTopLevelXTicketsLeft[tourId],
				};
			} else if (toursWithTopLevelLikelyToSellOut.includes(tourId)) {
				scarcityBoostersProperties = {
					...scarcityBoostersProperties,
					[ANALYTICS_PROPERTIES.BOOSTER_LABEL]: 'Likely To Sell Out',
				};
			}

			trackEvent({
				eventName: 'Variant Card Clicked',
				[ANALYTICS_PROPERTIES.TID]: tourId,
				[ANALYTICS_PROPERTIES.VID]: variantId,
				[ANALYTICS_PROPERTIES.DISCOUNT]: Boolean(discount),
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				[ANALYTICS_PROPERTIES.HAS_FREE_GT]: isFGT,
				'Tour Entry Time': getEntryTimeType(),
				'Tour Property': tourFilter,
				'Tour Property Type': filterType,
				'Is BNPL Variant': shouldShowRnplStrip,
				...trackingProperties,
				...scarcityBoostersProperties,
			});
		}
	};

	const scrollToTop = () =>
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});

	const handleNonAvailableTour = async () => {
		const { closestAvailableStrDate } = closestAvailable;

		trackEvent({
			eventName: 'Next Availability Clicked',
			tourGroupId: id,
		});
		onClosestAvailableClick?.({
			dateSelected: closestAvailableStrDate,
			prevDate: closestAvailableStrDate,
		});

		if (selectedDate !== closestAvailableStrDate) {
			notify.show({
				text:
					intl.t('VP_DATE_CHANGED') +
					' ' +
					getHumanReadableDate(
						closestAvailableStrDate,
						lang as any,
						'MMMM DD',
					),
				type: 'warning',
			});
			setClosestAvailableDate({ id, date: closestAvailableStrDate });
		}

		if (!isDesktop) {
			toggleLoading(true);
			await new Promise(resolve => setTimeout(resolve, 2000));
			toggleLoading(false);
		}

		if (selectedDate !== closestAvailableStrDate) {
			onVariantCardClick({
				tourId: tourId,
				variantId: variantId,
				selectedDateFromCard: closestAvailableStrDate,
				selectedTimeFromCard: null,
				shallow: true,
				isNextAvailableDateClicked: true,
			});
		}
		if (!preventScroll) scrollToTop();
	};

	const dispatch = useAppDispatch();

	useLayoutEffect(() => {
		if (
			fetchInventory &&
			showClosestAvailable &&
			closestAvailable &&
			!inventory &&
			!isPriceFetchInProgress
		) {
			dispatch(
				fetchPricingForRange({
					productId: id,
					variantId,
					lang,
					shouldSkipEarlyReturn: true,
					fromDate: closestAvailable?.closestAvailableStrDate,
					toDate: dayjs(closestAvailable?.closestAvailableStrDate)
						.add(1, 'day')
						.format('YYYY-MM-DD'),
				}),
			);
		}
	}, [showClosestAvailable, closestAvailable, inventory]);

	const hasSingleTimeslotScarcityBooster =
		(toursWithTopLevelLikelyToSellOut?.find?.(id => id === tourId) ||
			toursWithTopLevelXTicketsLeft[tourId]) &&
		isSingleTime;

	const variantNameToShow = (() => {
		if (
			flowType === BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT ||
			flowType === BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER
		) {
			return getTicketLabel({
				isAvailable,
				isFullWidth: false,
				tier: tour?.additionalProperties?.find(
					(item: any) => item.type === TOUR_PROPERTY_TYPE.TIER,
				)?.value,
				variantName,
				strings: {
					SHARED_AIRPORT_TRANSFER: intl.getMessage(
						'SHARED_AIRPORT_TRANSFER',
					),
				},
				tierProperty:
					tour?.additionalProperties?.find(
						(item: any) => item.type === TOUR_PROPERTY_TYPE.TIER,
					) ?? {},
			});
		}

		return variantName ? variantName : name;
	})();

	// Add getBoosterType function
	const getBoosterType = () => {
		if (isFGT) return 'HOExclusive';
		if (
			(shouldShowTicketsRemainingBooster &&
				currentTimeslotTourId === tourId) ||
			toursWithTopLevelXTicketsLeft[tourId]
		) {
			return 'xTicketsLeft';
		}
		return 'likelyToSellOut';
	};

	const resolveGuideProfilesExperiment =
		useAppSelector(state => getGuideProfilesExperimentBucket(state)) ===
		VARIANTS.SHOW_GUIDE_PROFILES;
	const isEligibleForGuideProfiles =
		eligibleVariantIdsForGuideProfiles.includes(variantId);

	const showGuideProfiles =
		resolveGuideProfilesExperiment && isEligibleForGuideProfiles;

	return (
		<StyledVariantCardWrapper
			hideBody={hideVariantDetails}
			ref={tourItemRef}
			$isNewSelectPage={isNewSelectPage}
			$isDexVariant={isDexVariant}
			data-variant-selected={isSelected}
			data-qa-marker={`variant-card-${
				isAvailable ? 'available' : 'soldout'
			}`}
		>
			<CardHead
				$hideBody={hideVariantDetails}
				$hasDescriptors={isAvailable}
				$isDexVariant={isDexVariant}
			>
				<Conditional
					if={
						isFGT ||
						(((!showDateLevelLikelyToSellOutBooster &&
							toursWithTopLevelLikelyToSellOut.includes(
								tourId,
							)) ||
							(tourId === currentTimeslotTourId &&
								shouldShowTicketsRemainingBooster) ||
							hasSingleTimeslotScarcityBooster) &&
							usingScarcityBoosters)
					}
				>
					<VariantLevelBooster
						boosterType={getBoosterType()}
						showIcon={true}
						ticketCount={
							shouldShowTicketsRemainingBooster &&
							currentTimeslotTourId === tourId
								? remaining
								: toursWithTopLevelXTicketsLeft[tourId] ?? 0
						}
					/>
				</Conditional>
				<div>
					<TextBlock
						as='h3'
						className='block'
						typeSetLabel={
							hideVariantDetails
								? TYPE_LABELS.HEADING_PRODUCT_CARD
								: TYPE_LABELS.HEADING_SMALL
						}
					>
						{variantNameToShow}
						<Conditional
							if={hideVariantDetails && showClosestAvailable}
						>
							<NextAvailableBooster
								handleNonAvailableTour={handleNonAvailableTour}
								closestAvailable={closestAvailable}
								isInTitle={hideVariantDetails}
							/>
						</Conditional>
					</TextBlock>
				</div>
				<Conditional if={isAvailable}>
					<VariantDescriptors tourId={tourId} />
				</Conditional>
				<PriceCTAWrapper>
					<PriceWrapper isAvailable={isAvailable}>
						<PriceBlock
							listingPrice={getListingPrice(
								inventory,
								currency,
								hasOtherPrices,
							)}
							showSavings
							noPriceFallback={
								<SoldoutText>
									<TextBlock
										className='block'
										typeSetLabel={TYPE_LABELS.HEADING_XS}
									>
										{intl.t('CMN_SOLD_OUT').toLowerCase()}
									</TextBlock>
								</SoldoutText>
							}
						/>
					</PriceWrapper>
					<ButtonWrapper>
						<Button
							as='button'
							size='small'
							icon={
								isAvailable && isSelected ? (
									<TickSvg className='tick-svg' />
								) : null
							}
							iconPosition='leading'
							variant={
								isAvailable && isSelected
									? 'tertiary'
									: 'secondary'
							}
							state={!isAvailable ? 'disabled' : 'default'}
							primaryText={capitalizeOnlyFirstLetter(CTA_TEXT)}
							onClick={isAvailable ? onTourSelect : noop}
							// when some one dragging the card from button, we don't want to trigger the onTourSelect and just scroll
							onTouchMove={() =>
								setIsDraggingCardFromButton(true)
							}
							// on safari iOS there is an issue, where only onTouchEnd is triggered and onClick is not triggered. remove this when we find why safari behaves this way
							onTouchEnd={(
								event: React.TouchEvent<HTMLButtonElement>,
							) => {
								event.preventDefault();
								if (isDraggingCardFromButton) {
									setIsDraggingCardFromButton(false);
									return;
								}

								return isAvailable ? onTourSelect() : undefined;
							}}
							aria-label='Select'
							aria-disabled={!isAvailable}
							aria-pressed={isAvailable && isSelected}
							data-qa-marker={`select-cta-${
								isAvailable ? 'available' : 'soldout'
							}-${index + 1}`}
						/>
					</ButtonWrapper>
				</PriceCTAWrapper>
			</CardHead>
			<Conditional
				if={
					!hideVariantDetails &&
					(finalVariantInfo || showClosestAvailable)
				}
			>
				<Body ref={contentRef} $showGuideProfiles={showGuideProfiles}>
					<Box>
						<Box
							className={css({
								padding: isDexVariant ? '0 space.16' : '',
							})}
						>
							<Conditional if={showClosestAvailable}>
								<Box
									marginBottom='space.16'
									className={
										showGuideProfiles
											? nextAvailableBoosterWrapperStyles
											: ''
									}
								>
									<NextAvailableBooster
										handleNonAvailableTour={
											handleNonAvailableTour
										}
										closestAvailable={closestAvailable}
									/>
								</Box>
							</Conditional>
							<Conditional
								if={
									isNewSelectPage &&
									finalVariantInfo &&
									!isDexVariant
								}
							>
								<Box>
									<Box
										className={css({
											borderTop: `1px solid`,
											borderColor:
												'semantic.dividers.dark',
											margin: '0 -1rem',
										})}
									/>
									<Conditional if={showGuideProfiles}>
										<GuideProfilesBanner
											productId={productId}
											variantRanking={index + 1}
										/>
									</Conditional>
								</Box>
							</Conditional>
						</Box>
						<Conditional if={isDexVariant}>
							<DexVariantInsert />
						</Conditional>
						<Conditional if={finalVariantInfo}>
							<Box
								className={css({
									padding: isDexVariant ? '0 1rem' : '',
								})}
							>
								<ReactMarkdownRenderer
									isFGT={isFGT}
									markdown={finalVariantInfo}
									hasTopBorder={
										!isNewSelectPage && !isDexVariant
									}
									externalLinkPopupHeader={
										variantName ? variantName : name
									}
									metadata={{
										[ANALYTICS_PROPERTIES.VARIANT_NAME]:
											variantName ?? name,
										[ANALYTICS_PROPERTIES.VID]: variantId,
										[ANALYTICS_PROPERTIES.LABEL]:
											finalVariantInfo,
									}}
									enableExternalLinksPopup
									hasTopPadding={!isDexVariant}
								/>
							</Box>
						</Conditional>
					</Box>
				</Body>
			</Conditional>
		</StyledVariantCardWrapper>
	);
};

export default VariantCard;
