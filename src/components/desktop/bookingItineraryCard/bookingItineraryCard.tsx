import { useRef } from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import Sticky from 'Components/common/sticky';
import { usePromoContext } from 'Components/mobile/bookingItineraryCard/hooks/usePromoContext';

import {
	isComboVariant,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
import { validateAllSelections } from 'Utils/validationUtils';

import { BOOKING_FLOW_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';

import { AirportTransferSelectionInfo } from './components/airportTransferSelectionInfo';
import { Banner } from './components/banner';
import { Cashback } from './components/cashback';
import { ComboSelection } from './components/comboSelection';
import { Discount } from './components/discount';
import { PaxDetail } from './components/paxDetail';
import { Selection } from './components/selection';
import { Summary } from './components/summary';
import { BookingStateContext } from './hooks/BookingStateContext';
import { useBookingCardCheckoutContext } from './hooks/useBookingCardCheckoutContext';
import { useDiscountContext } from './hooks/useDiscountContext';

type BookingItineraryCardPropsType = {
	productTags?: any;
	onBookNowClick: () => void;
	bookingStatus: string;
	bookButtonLockStatus: boolean;
	bookButtonText: string;
	paymentMethod: string;
	minNumberofPax: number;
	seatNumbers?: string[];
	showPriceChangeStrip: boolean;
	isOnSelectPage?: boolean;
	scrollToTour?: (index: number) => void;
	unchosenTourDateIndexes?: number[];
	clickToActionLoadingState?: boolean;
	validateBookingRequest?: () => any;
	getBookingRequest?: () => any;
	paypalOnClick?: (...arg: any) => Promise<any> | void;
	onPaymentCapture?: () => void;
};

const Container = styled.div`
	position: relative;
	background: #fff;
	border: 1px solid ${colors.GREY_DS.G6};
	border-radius: 12px;
	display: flex;
	flex-direction: column;
`;

const BookingItineraryCard = ({
	seatNumbers,
	onBookNowClick,
	bookButtonLockStatus,
	bookButtonText,
	paymentMethod,
	minNumberofPax,
	productTags,
	isOnSelectPage = false,
	scrollToTour,
	unchosenTourDateIndexes,
	clickToActionLoadingState = false,
	validateBookingRequest,
	getBookingRequest,
	paypalOnClick,
	onPaymentCapture,
}: BookingItineraryCardPropsType) => {
	const { booking, pricing, product } = useBookingCardCheckoutContext();

	const { flowType, livePricingSupported } = product;

	const isCombo = isComboVariant(pricing, booking.selectedVariantId);
	const { hasFeeDiscountSection } = useDiscountContext();
	const areSelectionValidated = validateAllSelections({ booking, pricing });

	const hidePricingBlock =
		isCombo && isOnSelectPage && unchosenTourDateIndexes?.length !== 0;

	usePromoContext({ isCombo });

	const iternaryCardContainerRef = useRef<HTMLDivElement | null>(null);

	const isPrivateAirportTransferFlow =
		flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

	return (
		<Sticky buffer={isOnSelectPage ? -24 : -32}>
			<Container ref={iternaryCardContainerRef}>
				<Banner
					iternaryCardContainerRef={iternaryCardContainerRef}
					hideDiscountSection={hidePricingBlock}
				/>
				<RenderOneOf
					positionalConditions={[
						isCombo,
						!isCombo && !isPrivateAirportTransferFlow,
						isPrivateAirportTransferFlow,
					]}
					noDefault
				>
					<ComboSelection
						isOnSelectPage={isOnSelectPage}
						scrollToTour={scrollToTour}
					/>
					<>
						<Selection seatNumbers={seatNumbers} />
						<Conditional
							if={
								areSelectionValidated ||
								isExternalSeatmapProduct(product)
							}
						>
							<PaxDetail seatNumbers={seatNumbers} />
						</Conditional>
					</>

					<AirportTransferSelectionInfo />
				</RenderOneOf>
				<Conditional if={hasFeeDiscountSection && !hidePricingBlock}>
					<Discount />
				</Conditional>
				<Summary
					hidePricingBlock={hidePricingBlock}
					hasFeeDiscountSection={hasFeeDiscountSection}
					onBookNowClick={onBookNowClick}
					bookButtonLockStatus={bookButtonLockStatus}
					bookButtonText={bookButtonText}
					paymentMethod={paymentMethod}
					isCombo={isCombo}
					minNumberofPax={minNumberofPax}
					productTags={productTags}
					flowType={flowType}
					isOnSelectPage={isOnSelectPage}
					livePricingSupported={livePricingSupported}
					clickToActionLoadingState={clickToActionLoadingState}
					validateBookingRequest={validateBookingRequest}
					getBookingRequest={getBookingRequest}
					paypalOnClick={paypalOnClick}
					onPaymentCapture={onPaymentCapture}
				/>
			</Container>
			<Conditional if={!isOnSelectPage}>
				<Cashback seatNumbers={seatNumbers} />
			</Conditional>
		</Sticky>
	);
};

const BookingItineraryCardContextWrapper = (
	props: BookingItineraryCardPropsType,
) => (
	<BookingStateContext>
		<BookingItineraryCard {...props} />
	</BookingStateContext>
);

export default BookingItineraryCardContextWrapper;
