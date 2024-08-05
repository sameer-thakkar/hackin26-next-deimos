import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';

import { Chevron } from 'Assets/svg/checkout/chevron';

import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { AirportTransferItinerary } from './airportTransferItinerary';
import { ComboItinerary } from './comboItinerary';
import { DiscountBlockWithShimmer } from './discountBlock';
import { ItinerarySelectionDetails } from './itinerarySelectionDetails';
import { Heading } from './style';

const ClickableArea = styled.div`
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
	border: none;
	position: relative;
	z-index: 1;

	&:active {
		transform: scale(0.98);
	}
`;

const Layout = styled.div`
	background-color: ${colors.WHITE};
	border: 1px solid rgba(255, 255, 255, 0.2);
	width: 100%;
	padding: 0.75rem;
	border-radius: 12px;
	display: flex;
	flex-direction: column;
	position: relative;
	z-index: 2;
`;

const Section = styled.section`
	display: flex;
	flex-direction: column;
	gap: 6px;
	padding-bottom: 0.5rem;
	border-bottom: 1px dashed ${colors.GREY_DS.G6};
`;

const PricePayable = styled.div`
	display: flex;
	justify-content: space-between;
	padding-top: 0.5rem;
`;

const PayableAs = styled.div`
	display: flex;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	color: ${colors.GREY_DS.G2};
`;

const Itinerary = ({
	tourName,
	seatNumbers,
	product,
}: {
	tourName: string;
	seatNumbers?: string[];
	product: any;
}) => {
	const isAirportTransfersFlow =
		product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

	return (
		<Section>
			<Heading data-qa-marker='it-product-name'>{tourName}</Heading>
			<RenderOneOf positionalConditions={[isAirportTransfersFlow, true]}>
				<AirportTransferItinerary />
				<ItinerarySelectionDetails seatNumbers={seatNumbers} />
			</RenderOneOf>
		</Section>
	);
};

export const ItineraryDetails = ({
	tourName,
	seatNumbers,
	isCombo,
	priceAsString,
	openDetailsSwipeSheet,
	isSwipeSheetOpen,
}: {
	tourName: string;
	seatNumbers?: string[];
	isCombo: boolean;
	priceAsString: string;
	isSwipeSheetOpen: boolean;
	openDetailsSwipeSheet: (position: string) => void;
}) => {
	const { product, priceSavedAsString } = useBookingCardCheckoutContext({
		seatNumbers,
	});

	return (
		<ClickableArea
			tabIndex={0}
			onClick={() => openDetailsSwipeSheet('Top Card')}
			role='button'
		>
			<Layout>
				<RenderOneOf positionalConditions={[isCombo, true]}>
					<ComboItinerary tourName={tourName} />
					<Itinerary
						tourName={tourName}
						seatNumbers={seatNumbers}
						product={product}
					/>
				</RenderOneOf>
				<PricePayable>
					<PayableAs>{strings.CP_TOTAL_PAYABLE}</PayableAs>
					<PayableAs>
						<div data-qa-marker='it-total-payable-price'>
							{priceAsString}
						</div>
						<Chevron
							style={{
								transform: `${
									isSwipeSheetOpen
										? 'rotate(180deg)'
										: 'revert'
								}`,
								transition: 'all 300ms ease-in-out',
							}}
						/>
					</PayableAs>
				</PricePayable>
			</Layout>
			<Conditional if={!!priceSavedAsString}>
				<DiscountBlockWithShimmer
					priceSavedAsString={priceSavedAsString}
				/>
			</Conditional>
		</ClickableArea>
	);
};
