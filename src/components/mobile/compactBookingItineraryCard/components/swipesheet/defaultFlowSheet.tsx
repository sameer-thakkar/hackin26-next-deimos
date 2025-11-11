import type { MutableRefObject } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import { PaxDetail } from 'Components/desktop/bookingItineraryCard/components/paxDetail';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useDiscountContext } from 'Components/desktop/bookingItineraryCard/hooks/useDiscountContext';
import { Discount } from 'Components/mobile/bookingItineraryCard/components/discount';

import { BOOKING_FLOW_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';

import { AirportTransferItinerary } from '../airportTransferItinerary';
import { ItinerarySelectionDetails } from '../itinerarySelectionDetails';
import { DiscountContainer } from '../style';

import { TourNameWithCover } from './components/tourNameWithCover';

const TopSection = styled.section<{ $isSolid: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 16px;
	padding-bottom: 1rem;
	border-bottom: 1px dashed ${colors.GREY.E2};
	border-style: ${({ $isSolid }) => ($isSolid ? 'solid' : 'dashed')};
`;

const ItinerarySelection = styled.div`
	display: flex;
	flex-direction: column;
	gap: 8px;
`;

const SelectionContainer = styled.div<{ $hasDiscountSection?: boolean }>`
	& > div:first-child {
		padding: 0.75rem 0 0;

		${({ $hasDiscountSection }) =>
			!$hasDiscountSection &&
			`padding-bottom: 1rem; border-bottom: 1px solid ${colors.GREY_DS.G6}`}
	}
`;

export const DefaultFlowSheet = ({
	id,
	imageUrl,
	seatNumbers,
	showTimeSection = true,
	showTourIdBasedBreakup = false,
	tourName,
	tooltipRef,
	isCustomBreakupCard = false,
	isCrossSell = false,
	isPaymentPage = false,
}: {
	id: string;
	imageUrl: string;
	seatNumbers?: string[];
	showTimeSection?: boolean;
	showTourIdBasedBreakup?: boolean;
	tourName: string;
	tooltipRef: MutableRefObject<{
		closeTooltip: () => void;
	} | null>;
	isCustomBreakupCard?: boolean;
	isCrossSell?: boolean;
	isPaymentPage?: boolean;
}) => {
	const { product } = useBookingCardCheckoutContext({
		seatNumbers,
		id,
	});

	const { hasFeeDiscountSection } = useDiscountContext({
		id,
		showTourIdBasedBreakup,
	});
	const isAirportTransfersFlow =
		product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

	return (
		<>
			<TopSection
				$isSolid={isAirportTransfersFlow && !hasFeeDiscountSection}
			>
				<TourNameWithCover tourName={tourName} imageUrl={imageUrl} />
				<ItinerarySelection>
					<RenderOneOf
						positionalConditions={[isAirportTransfersFlow, true]}
					>
						<AirportTransferItinerary viewOnSwipesheet />
						<ItinerarySelectionDetails
							id={id}
							seatNumbers={seatNumbers}
							showTimeSection={showTimeSection}
							stackedSeatsLayout
							viewOnSwipesheet
							isPayNowPage={isPaymentPage}
						/>
					</RenderOneOf>
				</ItinerarySelection>
			</TopSection>
			<Conditional if={!isAirportTransfersFlow && !isPaymentPage}>
				<SelectionContainer $hasDiscountSection={hasFeeDiscountSection}>
					<PaxDetail
						seatNumbers={seatNumbers}
						id={id}
						isMobile
						showTooltipOnClick
						shouldShowEachPaxPrice
						tooltipRef={tooltipRef}
						showTourIdBasedBreakup={showTourIdBasedBreakup}
						isCustomBreakupCard={isCustomBreakupCard}
					/>
				</SelectionContainer>
			</Conditional>
			<Conditional
				if={hasFeeDiscountSection && !isCrossSell && !isPaymentPage}
			>
				<DiscountContainer
					$isAirportTransferFlow={isAirportTransfersFlow}
				>
					<Discount
						isMobile
						hasDefaultHeight
						showTourIdBasedBreakup={showTourIdBasedBreakup}
						id={id}
					/>
				</DiscountContainer>
			</Conditional>
		</>
	);
};
