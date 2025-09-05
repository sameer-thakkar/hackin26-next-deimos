/* eslint-disable react/display-name */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';

import { strings } from '@headout/aqua';
import { Box, Icon, Text } from '@headout/eevee';
import CalendarTime from '@headout/onix/web/ui/stroke/CalendarTime';
import SvgInfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import ShieldTick from '@headout/onix/web/ui/stroke/ShieldTick';
import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { FLEXI_CANCELLATION_CUSTOMER_AVATARS_URL } from 'Components/common/flexibleCancellation/constants';
import { FlexibleCancellationInfo } from 'Components/common/flexibleCancellation/flexibleCancellationInfo';
import {
	avatarGroupStyles,
	detailItemStyles,
	flexiCancellationInfoModalContentStyles,
	headerStyles,
	headerSubtitleContainer,
	headerSubtitleStyles,
	headerTitleStyles,
	headoutProtectsStyles,
	infoPopupStyles,
	knowMoreLinkStyles,
	newToggleContainerStyles,
	noRefundDetailsStyles,
	noRefundTitleStyles,
	optionCardFadedStyles,
	optionCardStyles,
	optionContentStyles,
	optionDetailsStyles,
	optionPriceStyles,
	optionsContainerStyles,
	optionTitleStyles,
	optionTitleTextStyles,
	priceAmountStyles,
	priceAmountSubtextStyles,
	radioButtonStyles,
	refundGuaranteedCardFadedStyles,
	refundGuaranteedCardStyles,
	safeChoiceTagStyles,
	selectedRadioButtonStyles,
	socialProofFadedStyles,
	socialProofStyles,
} from 'Components/common/flexibleCancellation/flexibleCancellationToggle/styles';
import { useInsurancePremium } from 'Components/common/flexibleCancellation/hooks/useInsurancePremium';
import { useIsCancellationBeforeInsuranceDeadline } from 'Components/common/flexibleCancellation/hooks/useIsCancellationBeforeInsuranceDeadline';
import type { TInsuranceConfig } from 'Components/common/flexibleCancellation/types';
import {
	getInsurableAmount,
	getInsurableAmountFromSeatmapBreakup,
} from 'Components/common/flexibleCancellation/utils';
import Image from 'Components/common/image';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import PopUpSlide from 'Components/mobile/popUpSlide';

import useABTesting from 'Hooks/useABTesting';
import { useCookies } from 'Hooks/useCookies';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { isSeatmap } from 'Utils/bookingFlowUtils';
import { getSelectedInventory } from 'Utils/bookingUtils';
import { getCurrency } from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';
import { isWhitelabel } from 'Utils/hostUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getCurrenciesMap,
	getCurrentCityTimeZone,
	getCurrentLanguageCode,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { setBookingFlexiCancellationOptIn } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

export const FlexibleCancellationToggle = ({
	isMobile = false,
}: {
	isMobile?: boolean;
}) => {
	const searchParams = useSearchParams();
	const containerRef = useRef<HTMLDivElement | null>(null);

	const [isTracked, toggleTracked] = useState(false);

	const [showFlexibleCancellationInfo, setShowFlexibleCancellationInfo] =
		useState(false);

	const router = useRouter();

	const cookies = useCookies();

	const experimentVariantFromMB = cookies.cancellationInsuranceVariantFromMB;

	const productId = router.query.id as string;

	const {
		selectedTourId,
		selectedVendorId,
		pricing,
		booking,
		currentLanguage,
		currentCityTimezone,
		breakup,
		insuranceConfigs,
	} = useSelector(state => {
		const pricing = getPricing(state, productId);
		const booking = getBooking(state, productId);

		const selectedVendorId = (getSelectedInventory(pricing, booking) ?? {})
			.vendorId;

		const selectedTourId = booking?.selectedTourId;
		const currentLanguage = getCurrentLanguageCode(state);
		const currentCityTimezone = getCurrentCityTimeZone(state);
		const breakup = getBreakup(state);

		const insuranceConfigs = getProduct(state, productId)
			?.insuranceConfigs as TInsuranceConfig[];

		return {
			pricing,
			booking,
			selectedVendorId,
			selectedTourId,
			currentLanguage,
			currentCityTimezone,
			breakup,
			insuranceConfigs,
		};
	});

	const currency = getCurrency(breakup);

	const flexiCancellationOptIn = booking?.flexiCancellationOptIn ?? false;

	const host = useSelector(getHost);
	const shouldShowHeadoutProtect = isWhitelabel({ host });

	const dispatch = useDispatch();

	const selectedTIDVIDInsuranceConfig =
		insuranceConfigs?.find(
			(insuranceConfig: TInsuranceConfig) =>
				insuranceConfig.tourId === selectedTourId &&
				insuranceConfig.vendorId === selectedVendorId,
		) ?? null;

	const hasFreeCancellation = useSelector(state => {
		const selectedTourCancellationPolicy = getCheckoutMetadataById({
			state,
			id: productId,
		})?.[selectedTourId]?.cancellationPolicy;

		return selectedTourCancellationPolicy?.cancellable;
	});

	const experimentVariantFromHSID = useABTesting({
		shouldResolveVariant: !hasFreeCancellation,
		EXPERIMENT_TYPE: EXPERIMENT_NAMES.CANCELLATION_INSURANCE_EXPERIMENT,
		noTrack: true,
	});

	const experimentVariant =
		experimentVariantFromMB || experimentVariantFromHSID;

	const isCurrentTimeBeforeDeadline =
		useIsCancellationBeforeInsuranceDeadline({
			productId,
			deadlineMinutes:
				selectedTIDVIDInsuranceConfig?.cancellationDeadlineMinutes ?? 0,
			pricing,
			booking,
		});

	const percentageCoverage =
		selectedTIDVIDInsuranceConfig?.premiumPercentage ?? 0;

	const isSeatmapProduct = isSeatmap(pricing);

	const maxInsurableThresholdAmount =
		selectedTIDVIDInsuranceConfig?.maxInsurableThresholdAmount?.value ?? 0;
	const maxInsurableThresholdAmountCurrency =
		selectedTIDVIDInsuranceConfig?.maxInsurableThresholdAmount?.currency ??
		'';

	const {
		[maxInsurableThresholdAmountCurrency]: currencyInsuranceThreshold,
	} = useSelector(state => getCurrenciesMap(state));

	const insurableAmount = isSeatmapProduct
		? getInsurableAmountFromSeatmapBreakup(breakup)
		: getInsurableAmount(breakup);

	const canAvailFlexibleCancellation = useMemo(
		() =>
			!insurableAmount || maxInsurableThresholdAmount >= insurableAmount,
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[maxInsurableThresholdAmount, breakup],
	);

	const [isChecked, setChecked] = useState<boolean | null>(() => {
		if (
			searchParams?.get('flexibleCancellation') === 'true' ||
			flexiCancellationOptIn
		) {
			return true;
		}
		return null;
	});

	const { insurancePremium } = useInsurancePremium({
		isChecked: isChecked ?? false,
		selectedTIDVIDInsuranceConfig,
		productId,
		booking,
		pricing,
		breakup,
		insuranceConfigs,
		disableFetch: experimentVariant !== VARIANTS.TREATMENT,
	});

	const flexiCancellationReleasePeriod =
		selectedTIDVIDInsuranceConfig?.releasePeriod;

	const isCurrentTimeBeforeReleasePeriod =
		useIsCancellationBeforeInsuranceDeadline({
			productId,
			deadlineMinutes: flexiCancellationReleasePeriod ?? 0,
			pricing,
			booking,
		});

	const hideToggle =
		experimentVariant !== VARIANTS.TREATMENT ||
		!selectedTIDVIDInsuranceConfig ||
		!insurancePremium ||
		!isCurrentTimeBeforeDeadline ||
		!insurableAmount ||
		!isCurrentTimeBeforeReleasePeriod ||
		maxInsurableThresholdAmount <= 0 ||
		!flexiCancellationReleasePeriod ||
		hasFreeCancellation;

	useEffect(() => {
		dispatch(
			setBookingFlexiCancellationOptIn({
				id: productId,
				optIn: false,
			}),
		);
	}, []);

	useEffect(() => {
		if (
			(!canAvailFlexibleCancellation && isChecked === true) ||
			(!isCurrentTimeBeforeDeadline && isChecked === true)
		) {
			setChecked(false);
			dispatch(
				setBookingFlexiCancellationOptIn({
					id: productId,
					optIn: false,
				}),
			);

			const fetchBreakupThunk = isSeatmapProduct
				? fetchSeatmapBreakup
				: fetchBreakup;

			dispatch(
				fetchBreakupThunk({
					id: Number(productId),
					booking,
					pricing,
					fetchBreakupWithInsurance: false,
				}),
			);

			const { flexibleCancellation, ...otherQueryParams } = router.query;
			router.push(
				{
					pathname: router.pathname,
					query: otherQueryParams,
				},
				undefined,
				{
					shallow: true,
				},
			);
		}
	}, [canAvailFlexibleCancellation, isCurrentTimeBeforeDeadline]);

	const isOnScreen = useOnScreen({
		ref: hideToggle ? { current: null } : containerRef,
		disconnectAfterOneIntersection: true,
	});

	useEffect(() => {
		if (!isOnScreen) return;
		trackEvent({ eventName: 'Flexible Cancellation Options Viewed' });
	}, [isOnScreen]);

	useEffect(() => {
		if (!canAvailFlexibleCancellation) {
			toggleTracked(false);
		}
	}, [canAvailFlexibleCancellation]);

	useEffect(() => {
		if (isTracked || hideToggle || !canAvailFlexibleCancellation) return;
		toggleTracked(true);
		trackEvent({ eventName: 'Flexible Cancellation Applicable' });
	}, [hideToggle, canAvailFlexibleCancellation]);

	if (hideToggle) return null;

	const { cancellationDeadlineMinutes = 0 } =
		selectedTIDVIDInsuranceConfig ?? {};

	const handleFlexiCancellationToggle = (selectRefund: boolean) => {
		if (!canAvailFlexibleCancellation) {
			return;
		}

		if (isChecked === selectRefund) {
			return;
		}

		setChecked(selectRefund);
		dispatch(
			setBookingFlexiCancellationOptIn({
				id: productId,
				optIn: selectRefund,
			}),
		);

		const fetchBreakupThunk = isSeatmapProduct
			? fetchSeatmapBreakup
			: fetchBreakup;

		dispatch(
			fetchBreakupThunk({
				id: Number(productId),
				booking,
				pricing,
				fetchBreakupWithInsurance: selectRefund,
			}),
		);

		if (selectRefund) {
			router.push(
				{
					pathname: router.pathname,
					query: {
						...router.query,
						flexibleCancellation: true,
					},
				},
				undefined,
				{
					shallow: true,
				},
			);
		} else {
			const { flexibleCancellation, ...otherQueryParams } = router.query;
			router.push(
				{
					pathname: router.pathname,
					query: otherQueryParams,
				},
				undefined,
				{
					shallow: true,
				},
			);
		}

		trackEvent({
			eventName: 'Flexible Cancellation Clicked',
			Action: selectRefund ? 'Selected' : 'Deselected',
		});
	};

	const formatDeadlineDate = () => {
		if (!cancellationDeadlineMinutes) return null;

		const { selectedDate } = booking || {};
		const selectedInventory = getSelectedInventory(pricing, booking);
		const timeToCheck = selectedInventory?.startTime;

		if (!selectedDate || !timeToCheck) return null;

		const experienceTime = dayjs(selectedDate + timeToCheck);

		const deadlineTime = experienceTime.subtract(
			cancellationDeadlineMinutes,
			'minutes',
		);

		const userTimezone = currentCityTimezone || dayjs.tz.guess();
		const deadlineTimeInUserTz = deadlineTime.tz(userTimezone);

		const dateOptions: Intl.DateTimeFormatOptions = {
			month: 'short',
			day: 'numeric',
		};
		const timeOptions: Intl.DateTimeFormatOptions = {
			hour: 'numeric',
			minute: '2-digit',
			hour12: true,
		};

		const locale = currentLanguage || 'en';

		const date = deadlineTimeInUserTz
			.toDate()
			.toLocaleDateString(locale, dateOptions);
		const time = deadlineTimeInUserTz
			.toDate()
			.toLocaleTimeString(locale, timeOptions);

		return { date, time };
	};

	const deadlineInfo = formatDeadlineDate();

	return (
		<div className={newToggleContainerStyles} ref={containerRef}>
			<div className={headerStyles}>
				<Box as='div'>
					<Text className={headerTitleStyles}>
						{strings.FLEXIBLE_CANCELLATION.UNSURE_TRAVEL_PLANS}
					</Text>
					<Conditional if={!canAvailFlexibleCancellation}>
						<Box as='div' className={headerSubtitleContainer}>
							<Icon
								svg={SvgInfoCircle}
								width={isMobile ? 12 : 16}
								height={isMobile ? 12 : 16}
								color='core.joymustard.500'
								ariaLabel='info icon'
							/>
							<Text className={headerSubtitleStyles}>
								{strings.formatString(
									strings.FLEXIBLE_CANCELLATION
										.INSTANT_REFUND_DISABLED,
									<Text
										as='span'
										className={headerSubtitleStyles}
									>
										{formatPrice(
											maxInsurableThresholdAmount,
											currencyInsuranceThreshold,
										)}
									</Text>,
								)}
							</Text>
						</Box>
					</Conditional>
				</Box>

				<Conditional if={shouldShowHeadoutProtect}>
					<Box as='div' className={headoutProtectsStyles}>
						<Image
							src={`https://cdn-imgix.headout.com/assets/images/checkout/cancellation-insurance/headout-protect${
								isMobile ? '-mweb' : ''
							}.png`}
							alt='headout protects'
							width={isMobile ? 78 : 178}
							height={isMobile ? 48 : 36}
						/>
					</Box>
				</Conditional>
			</div>

			<div className={optionsContainerStyles}>
				<div
					className={
						canAvailFlexibleCancellation
							? refundGuaranteedCardStyles
							: refundGuaranteedCardFadedStyles
					}
					onClick={() => handleFlexiCancellationToggle(true)}
				>
					<div
						className={cx(
							radioButtonStyles,
							isChecked === true && selectedRadioButtonStyles,
						)}
					/>

					<div className={optionContentStyles}>
						<div className={optionTitleStyles}>
							<Text className={optionTitleTextStyles}>
								{
									strings.FLEXIBLE_CANCELLATION
										.REFUND_GUARANTEED
								}
							</Text>
							<Conditional if={canAvailFlexibleCancellation}>
								<Text className={safeChoiceTagStyles}>
									{strings.FLEXIBLE_CANCELLATION.SAFE_CHOICE}
								</Text>
							</Conditional>
						</div>

						<div className={optionDetailsStyles}>
							<div className={detailItemStyles}>
								<Icon
									svg={CalendarTime}
									width={16}
									height={16}
									ariaLabel='calender icon'
								/>
								<div>
									{deadlineInfo &&
										deadlineInfo.date &&
										deadlineInfo.time &&
										strings.formatString(
											strings.FLEXIBLE_CANCELLATION
												.CANCELLABLE_UNTIL,
											<Text
												textStyle='ui.label.small.heavy'
												style={{
													display: 'inline-block',
												}}
											>
												{deadlineInfo.date},{' '}
												{deadlineInfo.time}{' '}
												{
													strings
														.FLEXIBLE_CANCELLATION
														.LOCAL_TIME
												}
											</Text>,
										)}
								</div>
							</div>
							<div className={detailItemStyles}>
								<Icon
									svg={ShieldTick}
									width={16}
									height={16}
									ariaLabel='shield icon'
								/>
								{
									strings.FLEXIBLE_CANCELLATION
										.NO_QUESTIONS_ASKED
								}
							</div>
						</div>

						<button
							className={knowMoreLinkStyles}
							onClick={e => {
								e.stopPropagation();
								setShowFlexibleCancellationInfo(true);
								trackEvent({
									eventName: isMobile
										? 'Swipesheet Viewed'
										: 'Popup Viewed',
									[ANALYTICS_PROPERTIES.POPUP_TYPE]:
										'Flexible Cancellation',
								});
							}}
						>
							{strings.FLEXIBLE_CANCELLATION.KNOW_MORE}
						</button>

						<Conditional if={canAvailFlexibleCancellation}>
							<Box as='div' className={optionPriceStyles}>
								<Text className={priceAmountStyles}>
									{formatPrice(insurancePremium, currency)}
								</Text>
								<Text className={priceAmountSubtextStyles}>
									{strings.formatString(
										strings.FLEXIBLE_CANCELLATION
											.ONLY_PERCENTAGE_OF_TOTAL,
										percentageCoverage,
									)}
								</Text>
							</Box>
						</Conditional>
					</div>
				</div>

				<div
					className={
						canAvailFlexibleCancellation
							? optionCardStyles
							: optionCardFadedStyles
					}
					onClick={() => handleFlexiCancellationToggle(false)}
				>
					<div
						className={cx(
							radioButtonStyles,
							isChecked === false && selectedRadioButtonStyles,
						)}
					/>

					<div className={optionContentStyles}>
						<div>
							<div
								className={cx(
									optionTitleStyles,
									noRefundTitleStyles,
								)}
							>
								<Text className={optionTitleTextStyles}>
									{strings.FLEXIBLE_CANCELLATION.NO_REFUND}
								</Text>
							</div>

							<div className={optionDetailsStyles}>
								<Text className={noRefundDetailsStyles}>
									{
										strings.FLEXIBLE_CANCELLATION
											.IF_YOU_ARE_SURE
									}
								</Text>
							</div>
						</div>

						<Conditional if={canAvailFlexibleCancellation}>
							<Box as='div' className={optionPriceStyles}>
								<Text className={priceAmountStyles}>
									{formatPrice(0, currency)}
								</Text>
							</Box>
						</Conditional>
					</div>
				</div>
			</div>

			<div
				className={
					canAvailFlexibleCancellation
						? socialProofStyles
						: socialProofFadedStyles
				}
			>
				<div className={avatarGroupStyles}>
					<Image
						src={FLEXI_CANCELLATION_CUSTOMER_AVATARS_URL}
						alt='customer avatars'
						width={40}
						height={20}
					/>
				</div>
				<Text textStyle='ui.label.regular' color='semantic.text.grey.3'>
					{strings.formatString(
						strings.FLEXIBLE_CANCELLATION.CHOSEN_BY_TRAVELERS,
						35,
					)}
				</Text>
			</div>

			<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
				<PopUpSlide
					visible={showFlexibleCancellationInfo}
					allowTouchEvents
					isSelectorModal={true}
					fullHeight={false}
					onClose={() => setShowFlexibleCancellationInfo(false)}
				>
					<FlexibleCancellationInfo
						isMobile={isMobile}
						onRequestClose={() =>
							setShowFlexibleCancellationInfo(false)
						}
					/>
				</PopUpSlide>

				<Modal
					open={showFlexibleCancellationInfo}
					onRequestClose={() =>
						setShowFlexibleCancellationInfo(false)
					}
					showCloseButton
					contentClassName={flexiCancellationInfoModalContentStyles}
				>
					<div
						onClick={() => setShowFlexibleCancellationInfo(false)}
						className={infoPopupStyles}
					>
						<FlexibleCancellationInfo isMobile={isMobile} />
					</div>
				</Modal>
			</RenderOneOf>
		</div>
	);
};
