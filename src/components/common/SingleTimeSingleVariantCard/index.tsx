import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import TextBlock from '@headout/aer/src/atoms/TextBlock';

import {
	getTimeInvMap,
	getTimeSlotsList,
} from 'Components/desktop/timeListDropdown';

import { cleanupVariantInfo } from 'Utils/bookingFlowUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { isFreeGuidedTour } from 'Utils/tourUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { ReactMarkdownRenderer } from '../reactMarkdownRenderer';
import { VariantLevelBooster } from '../scarcityBoosters/VariantLevelBooster';

import { styles } from './styles';

const SingleTimeSingleVariantCard = () => {
	const { query } = useRouter();
	const tgId = query.id;

	const { booking, product, pricing } = useSelector(state => ({
		booking: getBooking(state, tgId),
		product: getProduct(state, tgId),
		pricing: getPricing(state, tgId),
	}));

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
					{strings.singleTimeSingleVariantCard.availability}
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
