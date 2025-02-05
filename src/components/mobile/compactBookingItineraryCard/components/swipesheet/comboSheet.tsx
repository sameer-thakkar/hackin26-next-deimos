import type { MutableRefObject } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { ComboAdditionalFees } from 'Components/desktop/bookingItineraryCard/components/comboAdditionalFees';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useDiscountContext } from 'Components/desktop/bookingItineraryCard/hooks/useDiscountContext';
import { Discount } from 'Components/mobile/bookingItineraryCard/components/discount';

import { getPricePayableBreakup } from 'Utils/bookingFlowUtils';
import { getBookingPriceBreakupList } from 'Utils/breakupUtils';

import colors from 'Static/typography/colors';

import { DiscountContainer } from '../style';

import { TourItinerary } from './components/comboTourItinerary';
import { TourNameWithCover } from './components/tourNameWithCover';

const ToursContainer = styled.div<{
	$hasAdditionalFeesSection?: boolean;
	$hasFeeDiscountSection?: boolean;
}>`
	padding: 0.75rem 0 0;
	display: flex;
	flex-direction: column;
	gap: 12px;

	${({ $hasAdditionalFeesSection, $hasFeeDiscountSection }) =>
		!$hasAdditionalFeesSection &&
		!$hasFeeDiscountSection &&
		`padding-bottom: 0.75rem; border-bottom: 1px dashed ${colors.GREY_DS.G5};`}

	${({ $hasAdditionalFeesSection }) =>
		$hasAdditionalFeesSection &&
		`padding-bottom: 0.75rem; border-bottom: 1px dashed ${colors.GREY_DS.G5};`}
`;

const AdditionalFeesContainer = styled.div<{ $hasBorder?: boolean }>`
	padding: 1rem 0 0;

	${({ $hasBorder }) =>
		$hasBorder &&
		`padding-bottom: 0.75rem; border-bottom: 1px dashed ${colors.GREY_DS.G5};`}
`;

export const ComboItinerarySheet = ({
	imageUrl,
	tourName,
	tooltipRef,
	id,
}: {
	imageUrl: string;
	tourName: string;
	id: string;
	tooltipRef: MutableRefObject<{
		closeTooltip: () => void;
	} | null>;
}) => {
	const { pricing, booking, breakup, product } =
		useBookingCardCheckoutContext({ id });
	const { tourIds } = pricing;
	const breakUpList = getBookingPriceBreakupList(breakup);
	const { hasFeeDiscountSection } = useDiscountContext({ id });
	const tourFeesList = getPricePayableBreakup(breakUpList, pricing) ?? [];
	const totalFees = tourFeesList?.reduce(
		(acc: any, breakupItem: any) => acc + breakupItem.extraCharges?.value,
		0,
	);

	const hasAdditionalFeesSection = totalFees > 0;

	return (
		<>
			<TourNameWithCover tourName={tourName} imageUrl={imageUrl} />
			<ToursContainer
				$hasAdditionalFeesSection={hasAdditionalFeesSection}
				$hasFeeDiscountSection={hasFeeDiscountSection}
			>
				{tourIds?.map((tourId: string, idx: number) => (
					<TourItinerary
						id={id}
						key={tourId}
						tourNumber={idx + 1}
						tourId={tourId}
						pricing={pricing}
						booking={booking}
					/>
				))}
			</ToursContainer>
			<Conditional if={hasAdditionalFeesSection}>
				<AdditionalFeesContainer $hasBorder={!hasFeeDiscountSection}>
					<ComboAdditionalFees
						pricing={pricing}
						currency={product?.currency}
						totalFees={totalFees}
						tourFeesList={tourFeesList}
						showTooltipOnClick
						tooltipRef={tooltipRef}
						isMobile
					/>
				</AdditionalFeesContainer>
			</Conditional>
			<Conditional if={hasFeeDiscountSection}>
				<DiscountContainer>
					<Discount isMobile hasDefaultHeight id={id} />
				</DiscountContainer>
			</Conditional>
		</>
	);
};
