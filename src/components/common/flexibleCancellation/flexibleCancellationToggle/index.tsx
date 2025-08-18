/* eslint-disable react/display-name */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Checkbox, Text } from '@headout/eevee';

import {
	FLEXI_CANCELLATION_SHIELD_SVG_URL,
	FLEXI_CANCELLATION_SHIELD_SVG_URL_DISABLED,
} from 'Components/common/flexibleCancellation/constants';
import { FlexibleCancellationInfo } from 'Components/common/flexibleCancellation/flexibleCancellationInfo';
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
import { getDurationInHours } from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getCurrenciesMap,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { setBookingFlexiCancellationOptIn } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import {
	flexContentStyles,
	flexibleCancellationContainer,
	flexiCancellationInfoModalContentStyles,
	infoButtonStyles,
	infoPopupStyles,
	toggleContainerStyles,
} from './styles';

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

	const { selectedTourId, selectedVendorId, pricing, booking } = useSelector(
		state => {
			const pricing = getPricing(state, productId);
			const booking = getBooking(state, productId);

			const selectedVendorId = (
				getSelectedInventory(pricing, booking) ?? {}
			).vendorId;

			const selectedTourId = booking?.selectedTourId;

			return {
				pricing,
				booking,
				selectedVendorId,
				selectedTourId,
			};
		},
	);

	const breakup = useSelector(state => getBreakup(state));

	const currency = getCurrency(breakup);

	const flexiCancellationOptIn = booking?.flexiCancellationOptIn ?? false;

	const insuranceConfigs = useSelector(
		state =>
			getProduct(state, productId)
				?.insuranceConfigs as TInsuranceConfig[],
	);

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

	const isSeatmapProduct = isSeatmap(pricing);

	const maxInsurableThresholdAmount =
		selectedTIDVIDInsuranceConfig?.maxInsurableThresholdAmount?.value ?? 0;
	const maxInsurableThresholdAmountCurrency =
		selectedTIDVIDInsuranceConfig?.maxInsurableThresholdAmount?.currency ??
		'';

	const insurableAmount = isSeatmapProduct
		? getInsurableAmountFromSeatmapBreakup(breakup)
		: getInsurableAmount(breakup);

	const canAvailFlexibleCancellation = useMemo(
		() =>
			!insurableAmount || maxInsurableThresholdAmount >= insurableAmount,
		[maxInsurableThresholdAmount, breakup],
	);

	const [isChecked, setChecked] = useState(
		() =>
			(searchParams?.get('flexibleCancellation') === 'true' &&
				canAvailFlexibleCancellation) ||
			flexiCancellationOptIn ||
			false,
	);

	const { insurancePremium } = useInsurancePremium({
		isChecked,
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

	const {
		[maxInsurableThresholdAmountCurrency]: currencyInsuranceThreshold,
	} = useSelector(state => getCurrenciesMap(state));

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
		if (isChecked) {
			dispatch(
				setBookingFlexiCancellationOptIn({
					id: productId,
					optIn: isChecked,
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
					fetchBreakupWithInsurance: true,
				}),
			);
		}
	}, []);

	useEffect(() => {
		if (
			(!canAvailFlexibleCancellation && isChecked) ||
			(!isCurrentTimeBeforeDeadline && isChecked)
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

			router.push(
				{
					pathname: router.pathname,
					query: {
						...router.query,
						flexibleCancellation: false,
					},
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
		trackEvent({ eventName: 'Flexible Cancellation Checkbox Viewed' });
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

	const deadlineHours = getDurationInHours(cancellationDeadlineMinutes);

	const handleFlexiCancellationToggle = () => {
		const newValue = !isChecked;
		setChecked(newValue);

		dispatch(
			setBookingFlexiCancellationOptIn({
				id: productId,
				optIn: newValue,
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
				fetchBreakupWithInsurance: newValue,
			}),
		);

		router.push(
			{
				pathname: router.pathname,
				query: {
					...router.query,
					flexibleCancellation: newValue,
				},
			},
			undefined,
			{
				shallow: true,
			},
		);

		trackEvent({
			eventName: 'Flexible Cancellation Clicked',
			Action: newValue ? 'Selected' : 'Deselected',
		});
	};

	return (
		<div className={toggleContainerStyles} ref={containerRef}>
			<div className={flexibleCancellationContainer}>
				<Checkbox
					onCheckedChange={handleFlexiCancellationToggle}
					id='flexible-cancellation-checkbox'
					size='small'
					variant='unstyled'
					hasCheckAnimation={false}
					defaultChecked={isChecked ? 'yes' : 'no'}
					state={
						canAvailFlexibleCancellation ? 'default' : 'disabled'
					}
				/>

				<div className={flexContentStyles.textContainer}>
					<Text className={flexContentStyles.heading}>
						{canAvailFlexibleCancellation
							? strings.formatString(
									strings.FLEXIBLE_CANCELLATION
										.FLEXI_CANCEL_AT,
									formatPrice(insurancePremium, currency),
							  )
							: strings.FLEXIBLE_CANCELLATION
									.FLEXI_CANCEL_AT_DISABLED}
					</Text>

					<Text className={flexContentStyles.subheading}>
						{canAvailFlexibleCancellation
							? strings.formatString(
									strings.FLEXIBLE_CANCELLATION
										.INSTANT_REFUND,
									deadlineHours,
							  )
							: strings.formatString(
									strings.FLEXIBLE_CANCELLATION
										.INSTANT_REFUND_DISABLED,
									formatPrice(
										maxInsurableThresholdAmount,
										currencyInsuranceThreshold,
									),
							  )}

						<button
							className={infoButtonStyles}
							onClick={() => {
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
					</Text>
				</div>
			</div>

			<Image
				src={
					canAvailFlexibleCancellation
						? FLEXI_CANCELLATION_SHIELD_SVG_URL
						: FLEXI_CANCELLATION_SHIELD_SVG_URL_DISABLED
				}
				alt='flexi-cancellation-shield'
				width={52}
				height={47.79}
			/>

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
