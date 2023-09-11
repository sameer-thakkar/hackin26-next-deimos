import { useRef } from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import Sticky from 'Components/common/sticky';
import { usePromoContext } from 'Components/mobile/bookingItineraryCard/hooks/usePromoContext';

import { isComboVariant } from 'Utils/bookingFlowUtils';
import { validateAllSelections } from 'Utils/validationUtils';

import colors from 'Static/typography/colors';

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
	checkboxState: boolean;
	onCheckboxToggle: () => void;
	bookButtonText: string;
	paymentMethod: string;
	minNumberofPax: number;
	seatNumbers?: string[];
	showPriceChangeStrip: boolean;
	isOnSelectPage?: boolean;
	scrollToTour?: (index: number) => void;
	unchosenTourDateIndexes?: number[];
};

const Container = styled.div`
	position: relative;
	background: #fff;
	border: 1px solid ${colors.GREY_DS.G7};
	border-radius: 12px;
	box-shadow: 0px 4px 16px 0px rgba(0, 0, 0, 0.06);
	display: flex;
	flex-direction: column;
`;

const BookingItineraryCard = ({
	seatNumbers,
	checkboxState,
	onCheckboxToggle,
	onBookNowClick,
	bookButtonLockStatus,
	bookButtonText,
	paymentMethod,
	minNumberofPax,
	productTags,
	isOnSelectPage = false,
	scrollToTour,
	unchosenTourDateIndexes,
}: BookingItineraryCardPropsType) => {
	const {
		booking,
		pricing,
		product: { flowType, livePricingSupported },
	} = useBookingCardCheckoutContext();
	const isCombo = isComboVariant(pricing, booking.selectedVariantId);
	const { hasFeeDiscountSection } = useDiscountContext();
	const areSelectionValidated = validateAllSelections({ booking, pricing });

	const hidePricingBlock =
		isCombo && isOnSelectPage && unchosenTourDateIndexes?.length !== 0;

	usePromoContext({ isCombo });

	const iternaryCardContainerRef = useRef<HTMLDivElement | null>(null);

	return (
		<Sticky buffer={isOnSelectPage ? -24 : -32}>
			<Container ref={iternaryCardContainerRef}>
				<Banner
					iternaryCardContainerRef={iternaryCardContainerRef}
					hideDiscountSection={hidePricingBlock}
				/>
				<RenderOneOf
					positionalConditions={[isCombo, !isCombo]}
					noDefault
				>
					<ComboSelection
						isOnSelectPage={isOnSelectPage}
						scrollToTour={scrollToTour}
					/>
					<>
						<Selection seatNumbers={seatNumbers} />
						<Conditional if={areSelectionValidated}>
							<PaxDetail seatNumbers={seatNumbers} />
						</Conditional>
					</>
				</RenderOneOf>
				<Conditional if={hasFeeDiscountSection && !hidePricingBlock}>
					<Discount />
				</Conditional>
				<Summary
					hidePricingBlock={hidePricingBlock}
					hasFeeDiscountSection={hasFeeDiscountSection}
					onCheckboxToggle={onCheckboxToggle}
					subscribed={checkboxState}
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
