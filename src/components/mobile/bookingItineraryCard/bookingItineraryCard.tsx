import {
	MutableRefObject,
	ReactElement,
	useLayoutEffect,
	useRef,
	useState,
} from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import PromoCode from 'Components/common/promoCode';
import RenderOneOf from 'Components/common/renderOneOf';
import { AirportTransferSelectionInfo } from 'Components/desktop/bookingItineraryCard/components/airportTransferSelectionInfo';
import { Cashback } from 'Components/desktop/bookingItineraryCard/components/cashback';
import { ComboSelection } from 'Components/desktop/bookingItineraryCard/components/comboSelection';
import { DiscountStrip } from 'Components/desktop/bookingItineraryCard/components/discountStrip';
import { PaxDetail } from 'Components/desktop/bookingItineraryCard/components/paxDetail';
import { Selection } from 'Components/desktop/bookingItineraryCard/components/selection';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useDiscountContext } from 'Components/desktop/bookingItineraryCard/hooks/useDiscountContext';

import { useHasScrolled } from 'Hooks/useHasScrolled';
import useOnScreen from 'Hooks/useOnScreen';
import { getBreakup } from 'Utils/stateUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { Discount } from './components/discount';
import { Navbar } from './components/navbar';
import { SelectionDetailStrip } from './components/selectionDetailStrip';
import { Summary } from './components/summary';
import { usePromoContext } from './hooks/usePromoContext';

const NAVBAR_HEIGHT = 56;

const Container = styled.div`
	${getRemValuesForStyling({
		'padding-top': 16,
		'padding-left': 24,
		'padding-right': 24,
	})};
`;

const Banner = styled.div<{ $imageUrl: string }>`
	width: 100%;
	position: relative;
	top: -${NAVBAR_HEIGHT}px;
	margin-bottom: -${NAVBAR_HEIGHT}px;
	display: flex;
	align-items: flex-end;
`;

const BannerImage = styled(Banner)<{ $imageUrl: string }>`
	background-repeat: no-repeat;
	background-position: center;
	background-size: cover;
	background-image: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)),
		url(${({ $imageUrl }) => $imageUrl});
`;

const BannerBackground = styled(Banner)`
	background-color: ${colors.BRAND_COLORS.SLATE_BLACK};
`;

const BannerText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	${getRemValuesForStyling({
		'padding-top': 12,
		'padding-left': 24,
		'padding-right': 24,
		'padding-bottom': 12,
	})};
	color: ${colors.WHITE};
`;

const SelectionDetail = styled.div`
	${getRemValuesForStyling({
		'margin-top': 24,
		'margin-left': 16,
		'margin-right': 16,
	})};
	${getRemValuesForStyling({
		'padding-top': 16,
		'padding-bottom': 16,
	})};
	position: relative;
	border: 1px solid ${colors.GREY.F0};
	background-color: ${colors.WHITE};
	box-shadow: 0px 4px 16px 0px rgba(0, 0, 0, 0.06);
	border-radius: 12px;
`;

const CashbackLayout = styled.div`
	${getRemValuesForStyling({
		'margin-left': 16,
		'margin-right': 16,
	})};
`;

const TimerWrapper = styled.div`
	position: sticky;
	top: 56px;
	z-index: 101;
`;

const PromoCodeLayout = styled.div`
	${getRemValuesForStyling({
		'margin-top': 24,
		'margin-left': 24,
		'margin-right': 24,
		'padding-bottom': 16,
	})};
	border-bottom: 1px solid ${colors.GREY_DS.G6};
`;

const CustomPromoText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.BEACH1};
	text-decoration: underline;
`;

type BookingItineraryCardPropsType = {
	isCombo: boolean;
	onPromoCodeApply: (arg: any) => void;
	onPromoCodeInputChange: (...arg: any[]) => void;
	isStickyVariant?: boolean;
	seatNumbers?: string[];
	showTimerStrip?: boolean;
	renderCheckoutTimeRemaining?: () => ReactElement;
	containerRef: MutableRefObject<HTMLDivElement | null>;
	id: string;
};

export const BookingItineraryCard = ({
	showTimerStrip,
	renderCheckoutTimeRemaining,
	seatNumbers,
	isCombo,
	onPromoCodeApply,
	onPromoCodeInputChange,
	containerRef,
	id,
}: BookingItineraryCardPropsType) => {
	const { pricing, product, user, booking } = useBookingState({ id });
	const breakup = useSelector(getBreakup);
	const { getBookingCardInfo, priceSavedAsString } =
		useBookingCardCheckoutContext({ id });
	const { onSetPromoCode } = usePromoContext({ isCombo, id });
	const selectionRef = useRef<HTMLDivElement | null>(null);
	const { hasFeeDiscountSection } = useDiscountContext({ id });
	const bannerRef = useRef<HTMLDivElement | null>(null);
	const timerRef = useRef<HTMLDivElement | null>(null);
	const [bannerHeight, setBannerHeight] = useState(NAVBAR_HEIGHT);
	const hasScrolled = useHasScrolled(bannerRef.current as HTMLElement);
	const isInView = useOnScreen({
		ref: selectionRef,
		options: {
			threshold: 0,
		},
	});
	const { name, imageUrl } = getBookingCardInfo();
	const BannerComponent = imageUrl ? BannerImage : BannerBackground;

	useLayoutEffect(() => {
		if (bannerRef.current) {
			setBannerHeight(
				bannerRef.current.getBoundingClientRect().height +
					NAVBAR_HEIGHT,
			);
		}
	}, []);

	const calculateTopForSelectionStrip = () =>
		showTimerStrip && timerRef.current
			? timerRef.current.getBoundingClientRect().height + NAVBAR_HEIGHT
			: NAVBAR_HEIGHT;

	const isAirportTransfersFlow =
		product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

	return (
		<>
			<Navbar id={id} isTransparent={!hasScrolled} />
			<BannerComponent
				$imageUrl={imageUrl}
				style={{
					height: bannerHeight,
				}}
			>
				<BannerText ref={bannerRef}>{name}</BannerText>
				{priceSavedAsString && (
					<DiscountStrip
						priceSavedAsString={priceSavedAsString}
						itineraryCardContainerRef={containerRef}
					/>
				)}
			</BannerComponent>

			<Conditional if={isAirportTransfersFlow}>
				<AirportTransferSelectionInfo />
			</Conditional>

			<Conditional
				if={
					showTimerStrip &&
					!isCombo &&
					typeof renderCheckoutTimeRemaining === 'function'
				}
			>
				<TimerWrapper ref={timerRef}>
					{renderCheckoutTimeRemaining?.()}
				</TimerWrapper>
			</Conditional>
			<Conditional if={!isCombo && !isAirportTransfersFlow}>
				<Container ref={selectionRef}>
					<Selection id={id} seatNumbers={seatNumbers} isMobile />
				</Container>
				<Conditional if={!isInView}>
					<SelectionDetailStrip
						id={id}
						heading={name}
						seatNumbers={seatNumbers}
						top={calculateTopForSelectionStrip()}
					/>
				</Conditional>
			</Conditional>
			<SelectionDetail>
				<RenderOneOf
					positionalConditions={[
						isCombo,
						!isCombo && !isAirportTransfersFlow,
					]}
					noDefault
				>
					<ComboSelection isMobile id={id} />
					<PaxDetail id={id} seatNumbers={seatNumbers} isMobile />
				</RenderOneOf>
				<Conditional if={hasFeeDiscountSection}>
					<Discount isMobile id={id} />
				</Conditional>
				<Summary
					id={id}
					hasFeeDiscountSection={hasFeeDiscountSection}
				/>
			</SelectionDetail>
			<CashbackLayout>
				<Cashback id={id} seatNumbers={seatNumbers} isMobile />
			</CashbackLayout>
			<PromoCodeLayout>
				<PromoCode
					breakup={breakup}
					booking={booking}
					product={product}
					pricing={pricing}
					onSetPromoCode={onSetPromoCode}
					onPromoCodeApply={onPromoCodeApply}
					onPromoCodeInputChange={onPromoCodeInputChange}
					user={user}
					customPromoHeading={
						<CustomPromoText>
							{strings.CPPC_HAVE_COUPON}
						</CustomPromoText>
					}
				/>
			</PromoCodeLayout>
		</>
	);
};
