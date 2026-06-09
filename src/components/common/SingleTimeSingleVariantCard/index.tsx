import React, { useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';

import TextBlock from '@headout/aer/src/atoms/TextBlock';

import {
	getTimeInvMap,
	getTimeSlotsList,
} from 'Components/desktop/timeListDropdown';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { cleanupVariantInfo } from 'Utils/bookingFlowUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getFirstAvailableTour } from 'Utils/productUtils';
import {
	getBooking,
	getBookingTgids,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { isFreeGuidedTour } from 'Utils/tourUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	setBookingPeople,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { ReactMarkdownRenderer } from '../reactMarkdownRenderer';
import { VariantLevelBooster } from '../scarcityBoosters/VariantLevelBooster';

import { styles } from './styles';

const SingleTimeSingleVariantCard = () => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const { query } = useRouter();
	const routeTgId = Array.isArray(query.id) ? query.id[0] : query.id;

	const { booking, product, pricing, tgId } = useAppSelector(state => {
		const tgId = routeTgId || getBookingTgids(state)?.[0] || '';

		return {
			booking: getBooking(state, tgId),
			product: getProduct(state, tgId),
			pricing: getPricing(state, tgId),
			tgId,
		};
	});

	useEffect(() => {
		if (!tgId || !pricing || !booking?.selectedDate) return;
		const firstTour = getFirstAvailableTour({
			pricing,
			selectedDate: booking.selectedDate,
		});
		if (!booking?.selectedTourId && firstTour?.id) {
			dispatch(
				setBookingTourId({
					id: tgId,
					tourId: firstTour.id,
					defaultSelection: true,
				}),
			);
		}
		if (!booking?.selectedVariantId && firstTour?.variantId) {
			dispatch(
				setBookingVariantId({
					id: tgId,
					variantId: firstTour.variantId,
					defaultSelection: true,
				}),
			);
		}
	}, [
		dispatch,
		tgId,
		pricing,
		booking?.selectedDate,
		booking?.selectedTourId,
		booking?.selectedVariantId,
	]);

	useEffect(() => {
		if (!tgId) return;

		if (!booking?.selectedTime) {
			dispatch(
				setBookingPeople({
					id: tgId,
					people: { selectionMap: null },
				}),
			);
		}
	}, [dispatch, tgId, booking?.selectedTime]);

	const time = useMemo(() => {
		if (
			!product ||
			!pricing ||
			!booking?.selectedDate ||
			!booking?.selectedTourId
		)
			return undefined;
		const timeInventoryMap = getTimeInvMap(
			product,
			pricing,
			booking.selectedDate,
			booking.selectedTourId,
		);
		const timeSlotsList = getTimeSlotsList({
			tgId,
			product,
			pricing,
			booking,
			timeInventoryMap,
		});
		return timeSlotsList?.[0]?.timeSlot as string | undefined;
	}, [
		tgId,
		product,
		pricing,
		booking?.selectedDate,
		booking?.selectedTourId,
	]);

	useEffect(() => {
		if (!tgId) return;

		if (!booking?.selectedTime && time) {
			dispatch(
				setBookingTime({ id: tgId, time, defaultSelection: true }),
			);
		}
		if (
			booking?.selectedTourId &&
			(!booking?.selectionMap ||
				Object.keys(booking?.selectionMap)?.length === 0)
		) {
			dispatch(
				setBookingSlot({
					id: tgId,
					time: time,
					pricing: pricing,
					tourId: booking?.selectedTourId,
				}),
			);
		}
	}, [
		dispatch,
		pricing,
		tgId,
		time,
		booking?.selectedTime,
		booking?.selectedTourId,
		booking?.selectionMap,
	]);

	const variant = product?.variants?.[0];
	const finalVariantInfo = cleanupVariantInfo(variant?.variantInfo || '');
	const isFGT = Boolean(
		product?.id &&
			booking?.selectedTourId &&
			isFreeGuidedTour(
				String(product.id),
				String(booking.selectedTourId),
			),
	);

	const formattedTime = getHumanReadableTime(time ?? '');

	return (
		<div className={styles.cardWrapper}>
			<div className={styles.cardHead}>
				<div className={styles.variantBooster}>
					<VariantLevelBooster
						boosterType='HOExclusive'
						showIcon={isFGT}
					/>
				</div>
				<TextBlock className={styles.availabilityText}>
					{intl.t('singleTimeSingleVariantCard.availability')}
				</TextBlock>
				<div className={styles.timeText}>{formattedTime || '—'}</div>
			</div>
			<div className={styles.cardBody}>
				<ReactMarkdownRenderer
					isFGT={isFGT}
					markdown={finalVariantInfo}
					hasTopBorder={false}
					metadata={{
						[ANALYTICS_PROPERTIES.VARIANT_NAME]: variant?.name,
						[ANALYTICS_PROPERTIES.VID]: variant?.id,
						[ANALYTICS_PROPERTIES.LABEL]: finalVariantInfo,
					}}
					enableExternalLinksPopup
				/>
			</div>
		</div>
	);
};

export default SingleTimeSingleVariantCard;
