import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
	getCurrentCityTimeZone as getZCurrentCityTimeZone,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { AnimatedArrow } from 'Components/common/hopOnHopOff/bottomCta';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { WalletSmall } from 'Assets/svg/rnpl';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useLiveInventorySupport } from 'Hooks/useLiveInventorySupport';
import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import { trackBookingFlowCTAClick } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getValidatedTourTime,
	isFlexiStart,
} from 'Utils/bookingFlowUtils';
import { formatTimeSuffix, localDateTimeToDayJSDate } from 'Utils/dateUtils';
import {
	getFirstAvailableTour,
	getOpenDatedValidity,
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getCheckoutMetadataById,
	getCurrentLanguageCode,
	getDomainConfig,
	getPricing,
	getProduct,
	getSelectPageExperimentFlow,
} from 'Utils/stateUtils';
import { isFreeGuidedTour } from 'Utils/tourUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BOTTOM_BAR_Z_INDEX = 1000002;

const layout = css({
	display: 'flex',
	flexDirection: 'row',
	justifyContent: 'space-between',
	alignItems: 'center',
	gap: '1rem',
});

const StyledBottomBar = styled.div<{
	$isNewSelectPage?: boolean;
	$showOnlyCta?: boolean;
}>`
	width: 100%;
	border-radius: 1px;
	background-color: ${colors.WHITE};
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
	position: fixed;
	bottom: 0;
	left: 0;
	transform: translate3d(0, var(--fixed-bottom-viewport-translate-y, 0), 0);
	will-change: transform;
	backface-visibility: hidden;
	padding: 0.875rem 1rem;

	&.bottom-bar-show {
		z-index: ${BOTTOM_BAR_Z_INDEX};
	}

	.info {
		display: flex;
		flex-direction: column;
		row-gap: 0.25rem;

		max-width: ${({ $showOnlyCta }) => ($showOnlyCta ? '0' : '600px')};
		transition: max-width 0.2s ease-in-out;

		${({ $isNewSelectPage }) =>
			$isNewSelectPage
				? `
					flex-shrink: 0;
					max-width: 140px;
				`
				: 'flex: 1;'}
	}

	.tour {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		text-align: left;
		color: ${colors.GREY_DS.G2};
		-webkit-box-orient: vertical;
		display: inline;
		-webkit-line-clamp: 1;
		text-overflow: ellipsis;
		overflow: hidden;
		display: -webkit-box;
	}

	.date-time {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY_DS.G3};
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	&:has(.rnpl-banner) {
		box-shadow: none;
		border-top: 1px solid rgba(226, 226, 226, 1);
	}

	.rnpl-banner {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		background: linear-gradient(
			0deg,
			rgba(214, 248, 255, 0.4),
			rgba(214, 248, 255, 0.4)
		);
		background-color: white;
		width: 100%;
		margin-left: -0.875rem;
		margin-right: -0.875rem;
		padding: 0.5rem 1rem;
		display: flex;
		gap: 4px;
		color: rgba(0, 68, 82, 1);
		position: absolute;
		top: -33px;
		display: flex;
		align-items: center;
	}
`;

const ButtonWrapper = styled.div<{
	$isFullWidth?: boolean;
	$startAnimation?: boolean;
}>`
	width: ${({ $isFullWidth }) => ($isFullWidth ? '100%' : '10.1875rem')};
	height: 2.75rem;
	transition: all 0.2s ease-in-out;
	margin-left: auto;
	button {
		transition: all 0.2s ease-in-out;
		margin-left: auto;
	}

	span:not(.arrow-wrapper, .arrow) {
		svg {
			transform: translateX(3px);
		}
		@keyframes bounceBeta {
			0% {
				transform: translateY(0px) scale(1);
			}
			15% {
				transform: translateY(-10px) scaleX(0.9);
			}
			30% {
				transform: translateY(0px) scale(1);
			}
			40% {
				transform: translateY(0px) scale(1);
			}
			55% {
				transform: translateY(-10px) scaleX(0.9);
			}
			70% {
				transform: translateY(0px) scale(1);
			}

			100% {
				transform: translateY(0px) scale(1);
			}
		}
		.arrow-wrapper {
			transform: rotate(90deg);
			display: flex;
			flex-direction: column;
			height: 12px;
			width: 12px;

			.arrow {
				display: inline-block;

				${({ $startAnimation }) =>
					$startAnimation &&
					`
                        animation-name: bounceBeta;
                        animation-duration: 3s;
                        animation-iteration-count: infinite;
                         animation-delay: 0.5s;
                    `}

				svg {
					width: 12px;
					height: 6px;
					path {
						stroke: ${colors.WHITE};
					}
				}
			}
			.segunda {
				animation-delay: 0.535s;
			}
		}
	}
`;

const BottomBarElements = ({
	booking,
	product,
	error,
	show,
	id,
	nextUrl,
	nextRoute,
	pricing,
	instantCheckout,
	deactivateNextButton,
	domainConfig,
	drawerType,
	isOpenDated,
	checkoutMetadata,
	experienceTimeZone,
	tourId,
	isPaxStage = false,
	onNextClickHandler = () => {},
	onTrackNextClicked = () => {},
	subtitleTextOverride = null,
	containerClassName = '',
	defaultName,
	showDateOnly,
	shouldRenderRnplBanner = false,
	shallowRoute = false,
	maxPaxException,
	ctaText = null,
	showOnlyCta = false,
}: any) => {
	const intl = useIntlAdapter();
	const router = useRouter();
	const lang = useAppSelector(getCurrentLanguageCode) || 'en';
	const {
		isLiveInventoryCheckInProgress,
		requestLiveInventoryCheckByProduct,
		fetchNonCachedInventory,
		trackLiveInventoryEvent,
	} = useLiveInventorySupport({
		tourGroupId: Number(id),
	});
	const isFGT = isFreeGuidedTour(String(id), booking?.selectedTourId);
	const selectPageExperimentFlow = useAppSelector(state =>
		getSelectPageExperimentFlow(state, id),
	);

	const isNewSelectPage = selectPageExperimentFlow?.mweb;

	const { trackingProperties } = useVariantDescriptors({
		tourId: booking?.selectedTourId,
	});

	const dispatch = useAppDispatch();
	const onClick = async () => {
		if (maxPaxException) {
			notify.show({
				text: maxPaxException,
				type: 'error',
				timeout: 3000,
			});
			return;
		}

		const { liveInventoryCheck } = product;
		const {
			selectedDate,
			selectedTime,
			selectionMap,
			selectedVariantId,
			selectedTourId,
		} = booking;

		if (
			isNewSelectPage &&
			!selectedTourId &&
			typeof window !== 'undefined'
		) {
			window.scrollTo({
				top: 0,
				behavior: 'smooth',
			});
			return;
		}

		const flowType = getAnalyticsFlowType(product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const hasSingleVariant = isSingleVariantProduct(product);
		const firstTour = getFirstAvailableTour({ pricing, selectedDate });

		if (isPaxStage && liveInventoryCheck) {
			const inventoryLocalTime = getValidatedTourTime({
				pricing,
				tourId,
				selectedDate,
				selectedTime,
			});
			const shouldUpdateInventory =
				await requestLiveInventoryCheckByProduct([
					{
						tourId,
						inventoryLocalDate: selectedDate,
						inventoryLocalTime,
						bookingFlowType: 'VARIANT',
						paxToCountMap: selectionMap,
					},
				]);

			onNextClickHandler?.(shouldUpdateInventory);

			if (shouldUpdateInventory) {
				fetchNonCachedInventory({
					selectedDate,
				});
				trackLiveInventoryEvent({
					tourId,
					variantId: hasSingleVariant
						? firstTour?.variantId
						: selectedVariantId,
				});

				if (!hasSingleVariant) {
					dispatch(
						setBookingTourId({
							id,
							tourId: null,
							defaultSelection: null,
						}),
					);

					dispatch(
						setBookingVariantId({
							id,
							variantId: null,
							defaultSelection: null,
						}),
					);
				}

				dispatch(
					setBookingTime({
						id,
						time: null,
						defaultSelection: null,
					}),
				);

				const selectStageRoute = getBookingFlowRoute({
					stage: BOOKING_FLOW_STAGE.SELECT,
					lang: router.query.lang || lang,
					date: selectedDate,
					whitelistedQueryparams: { showInventoryPopup: true },
				});

				const selectStageUrl = getBookingFlowUrl({
					id,
					stage: BOOKING_FLOW_STAGE.SELECT,
					lang: router.query.lang || lang,
					date: selectedDate,
					whitelistedQueryparams: { showInventoryPopup: true },
				});

				return router.push(selectStageRoute, selectStageUrl, {
					shallow: isNewSelectPage || shallowRoute,
				});
			}
		}

		trackBookingFlowCTAClick({
			Label: intl.t('NEXT'),
			tgid: id,
			flowType,
			[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
			[ANALYTICS_PROPERTIES.HAS_FREE_GT]: isFGT,
			drawerType,
			...trackingProperties,
		});

		if (isPaxStage && onTrackNextClicked) {
			onTrackNextClicked();
		}

		if (error) {
			notify.show({
				text: error,
				type: 'error',
				timeout: 3000,
			});
		} else if (nextUrl) {
			router.push(nextRoute, nextUrl, {
				shallow: isNewSelectPage || shallowRoute,
			});
		} else {
			const stage = BOOKING_FLOW_STAGE.CHECKOUT;
			// @ts-expect-error TS(2345): Argument of type '{ id: any; stage: string; }' is ... Remove this comment to see the full error message
			router.push({ id, stage });
		}
	};

	const getSubtitleText = () => {
		const { selectedDate, selectedTime, selectedTourId } = booking;

		if (isOpenDated) {
			return getOpenDatedValidity({
				checkoutMetadata,
				experienceTimeZone,
				selectedTourId,
				intl,
			});
		}
		if (showDateOnly) {
			const localDateTime = localDateTimeToDayJSDate(
				selectedDate,
				selectedTime || '',
			);
			return localDateTime.format('ddd, MMM D');
		}

		if (!selectedDate || !selectedTime || !selectedTourId) {
			if (selectedDate && selectedTourId && !selectedTime)
				return localDateTimeToDayJSDate(selectedDate).format(
					'ddd, MMM D',
				);
			return '--:-- --';
		}
		const isFlexStart = isFlexiStart(getTourFromTourId(selectedTourId));

		if (!isFlexStart) {
			const localDateTime = localDateTimeToDayJSDate(
				selectedDate,
				selectedTime || '',
			);
			const formatString = 'ddd, MMM D, LT';
			return formatTimeSuffix(localDateTime.format(formatString));
		}

		const localDate = localDateTimeToDayJSDate(selectedDate);
		return localDate.format('ddd, MMM D');
	};

	const getTourFromTourId = (tourId: any) =>
		pricing?.tourMap?.[String(tourId)]?.[0];

	const bottomBarRef = useRef<HTMLDivElement>(null);

	/**
	 * Title displays:
	 * 1. Tour name in Mt case
	 * 2. Date in St case
	 */
	const getTitleText = () => {
		const { selectedTourId } = booking;
		if (defaultName) return defaultName;
		if (!selectedTourId) {
			return null;
		}
		const hasSingleVariant = !hasMultipleAvailableVariants(product);

		if (hasSingleVariant) {
			return !instantCheckout ? product?.name : null;
		}
		return getTourFromTourId(selectedTourId)?.variantName;
	};

	const isButtonLoading =
		isLiveInventoryCheckInProgress ||
		router.asPath.includes(BOOKING_FLOW_STAGE.CHECKOUT);

	const buttonRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (bottomBarRef.current) {
			bottomBarRef.current.blur();
		}
	}, [booking?.selectedTourId]);

	const { showRnplDescriptor } = useVariantDescriptors({
		tourId: booking?.selectedTourId,
	});

	const showFilters =
		isGuidedTourFlow(product) || isFilterPropertiesFlow(product);

	return (
		/* Note: Fix: Always append wrapper in class-name for top level div class */
		<StyledBottomBar
			className={`bottom-bar ${
				show ? 'bottom-bar-show' : ''
			} ${containerClassName}`}
			$isNewSelectPage={isNewSelectPage}
			$showOnlyCta={showOnlyCta}
		>
			<Conditional if={shouldRenderRnplBanner && showRnplDescriptor}>
				<div className='rnpl-banner'>
					<div>
						<WalletSmall />
					</div>
					<div>
						{intl.t(
							'RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER_AT_CHECKOUT',
						)}
					</div>
				</div>
			</Conditional>
			<div className={layout}>
				<Conditional
					if={
						(booking?.selectedTourId || !isNewSelectPage) &&
						!showOnlyCta
					}
				>
					<div className='info'>
						<Conditional if={!isOpenDated}>
							<LSpan className='tour'>{getTitleText()}</LSpan>
						</Conditional>

						<Conditional if={!instantCheckout}>
							<LSpan className='date-time block'>
								{subtitleTextOverride ?? getSubtitleText()}
							</LSpan>
						</Conditional>
					</div>
				</Conditional>
				<Conditional
					if={
						isNewSelectPage &&
						!booking?.selectedTourId &&
						showFilters
					}
				>
					<Box
						className={css({
							height: '40px',
							minWidth: '140px',
						})}
					/>
				</Conditional>

				<ButtonWrapper
					$isFullWidth={isNewSelectPage || showOnlyCta}
					$startAnimation={true}
				>
					<Button
						as='button'
						onClick={onClick}
						primaryText={ctaText || intl.t('NEXT')}
						state={
							isButtonLoading
								? 'loading'
								: deactivateNextButton
								? 'disabled'
								: 'default'
						}
						{...(selectPageExperimentFlow?.mweb && {
							icon: <AnimatedArrow />,
							iconPosition: 'trailing',
						})}
						ref={buttonRef}
						data-qa-marker={'bottom-bar-next-button'}
						data-qa-id={'bottom-bar-next-button'}
					/>
				</ButtonWrapper>
			</div>
		</StyledBottomBar>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	id: ownProps.id,
	booking: getBooking(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
	product: getProduct(state, ownProps.id),
	domainConfig: getDomainConfig(state),
	experienceTimeZone: getZCurrentCityTimeZone(ownProps?.zState),
	checkoutMetadata: getCheckoutMetadataById({ state, id: ownProps.id }),
});

const selectBottomBarZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
	cities: getZCitiesMap(state),
});

const ConnectedBottomBar = (ownProps: any) => {
	const zState = useZStore(selectBottomBarZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	return (
		<BottomBarElements {...ownProps} {...stateProps} dispatch={dispatch} />
	);
};
export default ConnectedBottomBar;
