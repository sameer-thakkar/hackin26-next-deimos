/* eslint-disable react/display-name */
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Checkbox, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Image from 'Components/common/image';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import PopUpSlide from 'Components/mobile/popUpSlide';

import useABTesting from 'Hooks/useABTesting';
import { useCookies } from 'Hooks/useCookies';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { isSeatmap } from 'Utils/bookingFlowUtils';
import {
	getSelectedInventory,
	isBroadwayMB,
	isLttShow,
} from 'Utils/bookingUtils';
import { getCurrency } from 'Utils/breakupUtils';
import { getDurationInHours } from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { setBookingFlexiCancellationOptIn } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import { FLEXI_CANCELLATION_SHIELD_SVG_URL } from '../constants';
import { FlexibleCancellationInfo } from '../flexibleCancellationInfo';
import { useInsurancePremium } from '../hooks/useInsurancePremium';
import { useIsCancellationBeforeInsuranceDeadline } from '../hooks/useIsCancellationBeforeInsuranceDeadline';
import type { TInsuranceConfig } from '../types';

import {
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

	const [isChecked, setChecked] = useState(
		() => searchParams?.get('flexibleCancellation') === 'true' || false,
	);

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

	const { host } = useSelector(state => {
		return {
			host: getHost(state),
		};
	});

	const experimentVariantFromHSID = useABTesting({
		shouldResolveVariant: !hasFreeCancellation,
		EXPERIMENT_TYPE: EXPERIMENT_NAMES.CANCELLATION_INSURANCE_EXPERIMENT,
		noTrack: !(isLttShow(host) || isBroadwayMB(host)),
	});

	const experimentVariant =
		experimentVariantFromMB || experimentVariantFromHSID;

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

	const isCurrentTimeBeforeDeadline =
		useIsCancellationBeforeInsuranceDeadline({
			productId,
			cancellationDeadlineMinutes:
				selectedTIDVIDInsuranceConfig?.cancellationDeadlineMinutes ?? 0,
			pricing,
			booking,
		});

	const isSeatmapProduct = isSeatmap(pricing);

	const showToggle =
		experimentVariant !== VARIANTS.TREATMENT ||
		!selectedTIDVIDInsuranceConfig ||
		!insurancePremium ||
		!isCurrentTimeBeforeDeadline ||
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

	const isOnScreen = useOnScreen({
		ref: showToggle ? { current: null } : containerRef,
		disconnectAfterOneIntersection: true,
	});

	useEffect(() => {
		if (!isOnScreen) return;
		trackEvent({ eventName: 'Flexible Cancellation Checkbox Viewed' });
	}, [isOnScreen]);

	useEffect(() => {
		if (isTracked) return;
		toggleTracked(true);
		trackEvent({ eventName: 'Flexible Cancellation Applicable' });
	}, [isOnScreen]);

	if (showToggle) return null;

	const { cancellationDeadlineMinutes } = selectedTIDVIDInsuranceConfig;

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
			<Checkbox
				onCheckedChange={handleFlexiCancellationToggle}
				id={'flexible-cancellation-checkbox'}
				size='small'
				variant='unstyled'
				hasCheckAnimation={false}
				defaultChecked={isChecked ? 'yes' : 'no'}
			/>

			<div
				className={css({
					flex: 1,
				})}
			>
				<Text textStyle={'Semantics/Subheading/Large'}>
					{strings.formatString(
						strings.FLEXIBLE_CANCELLATION.FLEXI_CANCEL_AT,
						formatPrice(insurancePremium, currency),
					)}
				</Text>

				<Text
					textStyle={'Semantics/Para/Regular'}
					className='description'
				>
					{strings.formatString(
						strings.FLEXIBLE_CANCELLATION.INSTANT_REFUND,
						deadlineHours,
					)}
				</Text>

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
			</div>

			<Image
				src={FLEXI_CANCELLATION_SHIELD_SVG_URL}
				alt='flexi-cancellation-shield'
				width={51}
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

				<div
					onClick={() => setShowFlexibleCancellationInfo(false)}
					className={infoPopupStyles}
				>
					<Modal
						open={showFlexibleCancellationInfo}
						onRequestClose={() =>
							setShowFlexibleCancellationInfo(false)
						}
						showCloseButton
					>
						<FlexibleCancellationInfo isMobile={isMobile} />
					</Modal>
				</div>
			</RenderOneOf>
		</div>
	);
};
