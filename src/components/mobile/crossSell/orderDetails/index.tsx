import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { CROSS_SELL_EVENT_PROPERTIES } from 'Containers/mobile/crossSell/providers/Analytics';
import { useCrossSellAnalytics } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useCrossSellAnalytics';

import Conditional from 'Components/common/conditional';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
import { Discount } from 'Components/mobile/bookingItineraryCard/components/discount';
import { BillableCurrencyBanner } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/totalPayable';
import { BookingItineraryCard } from 'Components/mobile/crossSell/orderDetails/bookingIteneraryCard';
import { IndividualBreakupCard } from 'Components/mobile/crossSell/orderDetails/individualBreakupCard';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { CloseIconWithoutBackground } from 'Assets/svg/checkout/CloseIcon';
import { ArrowLeft } from 'Assets/svg/header/ArrowLeft';

import { useIsOverflowing } from 'Hooks/useIsOverflowing';
import { trackEvent } from 'Utils/analytics';
import { getBookingTgids } from 'Utils/stateUtils';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	DiscountWrapper,
	Header,
	Heading,
	TotalPayableWrapper,
} from './styles';

export const StyledContainer = styled.div<{
	$showIndividualBreakup?: boolean;
	$isTotalPayableSticky?: boolean;
	$isCheckoutPage?: boolean;
	$isAddOnFlow?: boolean;
}>`
	.overflow-container {
		position: relative;
		top: 0;
		overflow: hidden;
		max-height: 85vh;
		height: 100%;

		.cards-list {
			overflow-y: scroll;
			height: ${({ $isTotalPayableSticky }) =>
				$isTotalPayableSticky ? `calc(100% - 56px)` : '100%'};
			padding: 1.25rem 1rem
				${({ $isCheckoutPage, $isAddOnFlow }) =>
					$isCheckoutPage && !$isAddOnFlow ? '2.5rem' : '5.75rem'};
			display: flex;
			flex-direction: column;
			transition: transform 300ms ease-in-out;
			${({ $showIndividualBreakup }) =>
				$showIndividualBreakup && `transform: translateX(-100%);`}
		}

		.individual-breakup {
			height: 100%;
			width: 100%;
			position: absolute;
			top: 0;
			transform: translateX(100%);
			transition: transform 300ms ease-in-out;
			padding: 1rem;
			${({ $showIndividualBreakup }) =>
				$showIndividualBreakup && `transform: translateX(0);`}
		}
	}
	.core-popup-slide-body {
		height: calc(85vh - 3.75rem);
		height: calc((var(--1dvh, 1vh) * 85) - 3.75rem);
		height: calc(85dvh - 3.75rem);
	}
`;

type TSwipeSheetProps = {
	isOpen: boolean;
	disableDelete?: boolean;
	isTotalPayableSticky?: boolean;
	isBillableCurrencyBannerVisible?: boolean;
	closeSwipeSheet: (position: string) => void;
	baseTgid: string;
	isAddOnFlow?: boolean;
	shouldTrackHomeCurrencyExperiment?: boolean;
};

const CartOrderDetailsSwipeSheet = memo(
	({
		closeSwipeSheet,
		isOpen,
		disableDelete,
		isBillableCurrencyBannerVisible,
		baseTgid,
		isTotalPayableSticky = false,
		isAddOnFlow = false,
		shouldTrackHomeCurrencyExperiment,
	}: TSwipeSheetProps) => {
		const { bookingTgids } = useSelector(state => ({
			bookingTgids: [
				baseTgid,
				...getBookingTgids(state).filter(tgid => tgid != baseTgid),
			],
		}));
		const { priceAsString } = useBreakupContext({ id: bookingTgids[0] });
		const [selectedTgid, toggleSelectedTgid] = useState<string | null>(
			bookingTgids.length > 1 ? null : bookingTgids[0],
		);
		const [enableStickyBottomBar, toggleStickyBottomBar] =
			useState<boolean>(true);
		const [isIndividualBreakup, toggleIndividualBreakup] =
			useState<boolean>(bookingTgids.length > 1 ? false : true);

		const tooltipRef = useRef<null | { closeTooltip: () => void }>(null);
		const overflowContainerRef = useRef<HTMLDivElement>(null);
		const { elRef, isOverflowing } = useIsOverflowing({ isOpen });
		const router = useRouter();
		const isCheckoutPage = router.pathname.includes(
			BOOKING_FLOW_STAGE.CHECKOUT,
		);

		const handleScroll = useCallback(() => {
			const container = overflowContainerRef.current;
			if (container) {
				const isAtEnd =
					container.scrollHeight - container.scrollTop - 160 <=
					container.clientHeight;
				toggleStickyBottomBar(!isAtEnd);
			}
		}, []);

		const closeTooltip = (event: any) => {
			const targetElement = event.target;
			if (elRef.current?.contains(targetElement)) {
				trackEvent({
					eventName: 'Itinerary Card Deadclick',
					Label:
						targetElement.tagName == 'IMG'
							? 'Image'
							: targetElement.textContent,
				});
			}
			tooltipRef.current?.closeTooltip?.();
		};

		const handleBackButtonClick = useCallback(() => {
			toggleIndividualBreakup(false);
			setTimeout(() => toggleSelectedTgid(null), 300);
		}, []);

		const touchEventsClickHandler = (e: React.TouchEvent) => {
			if (overflowContainerRef.current) {
				const hasScrolled = overflowContainerRef.current.scrollTop > 0;
				if (hasScrolled) {
					e.stopPropagation();
				}
			}
		};

		const { trackOrderDetailsCTAClicked } = useCrossSellAnalytics();

		useEffect(() => {
			if (isOpen) return;
			toggleIndividualBreakup(false);
			toggleSelectedTgid(null);
		}, [isOpen]);

		useEffect(() => {
			if (isOpen) return;
			if (bookingTgids.length !== 1) {
				toggleSelectedTgid(null);
				toggleIndividualBreakup(false);
				return;
			}
			toggleSelectedTgid(bookingTgids[0]);
			toggleIndividualBreakup(true);
		}, [bookingTgids]);

		useEffect(() => {
			const container = overflowContainerRef.current;
			if (container) {
				const scrollableDistance =
					container.scrollHeight - container.clientHeight;

				if (scrollableDistance >= 100) {
					container.addEventListener('scroll', handleScroll);
				} else {
					toggleStickyBottomBar(false);
				}
			}

			return () => {
				if (container) {
					container.removeEventListener('scroll', handleScroll);
				}
			};
		}, [handleScroll]);

		return (
			<StyledContainer
				onClick={closeTooltip}
				$showIndividualBreakup={isIndividualBreakup}
				$isTotalPayableSticky={isTotalPayableSticky}
				$isCheckoutPage={isCheckoutPage}
				$isAddOnFlow={isAddOnFlow}
			>
				<PopUpSlide
					visible={isOpen}
					onClose={() => closeSwipeSheet('Overlay')}
					isSelectorModal
					fullHeight={false}
					allowTouchEvents
				>
					<Header
						$showBackButton={
							isIndividualBreakup && bookingTgids.length > 1
						}
					>
						<button
							id='order-details-back-btn'
							onClick={handleBackButtonClick}
						>
							<ArrowLeft />
						</button>
						<Heading>
							{strings.MWEB_CHECKOUT_PAGE.ORDER_DETAILS}
						</Heading>
						<button
							id='close-order-details-btn'
							onClick={() => closeSwipeSheet('Close Button')}
						>
							<CloseIconWithoutBackground />
						</button>
					</Header>
					<div className='overflow-container'>
						<Conditional if={bookingTgids.length > 1}>
							<div
								className='cards-list'
								ref={overflowContainerRef}
								onTouchStart={touchEventsClickHandler}
								onTouchMove={touchEventsClickHandler}
								onTouchEnd={touchEventsClickHandler}
							>
								{bookingTgids.map((tgid: any, idx: number) => (
									<BookingItineraryCard
										isSwipeSheetOpen={isOpen}
										tgid={tgid}
										idx={idx}
										isAddOnProduct={isAddOnFlow}
										key={`${tgid}-booking-itinerary-card`}
										showTimeSection={
											!isAddOnFlow || idx === 0
										}
										showDeleteIcon={
											!disableDelete && idx !== 0
										}
										showDiscountRemovalWarning={
											bookingTgids.length < 3
										}
										onCloseSwipeSheet={closeSwipeSheet}
										onClick={() => {
											toggleSelectedTgid(tgid);
											toggleIndividualBreakup(true);

											trackOrderDetailsCTAClicked(
												'Expand Order Summary',
												{
													[CROSS_SELL_EVENT_PROPERTIES.TGID]:
														tgid,
												},
											);
										}}
									/>
								))}
								<DiscountWrapper
									$isCrossSell={
										!isAddOnFlow && !isIndividualBreakup
									}
								>
									<Discount
										isMobile
										id={bookingTgids[0]}
										showCartDiscount={false}
										showInventoryDiscount={false}
										isCrossSell={true}
										discountAvailableClassName='discount-layout'
									/>
								</DiscountWrapper>
								<Conditional
									if={
										!isIndividualBreakup &&
										!isAddOnFlow &&
										(isTotalPayableSticky ||
											!isCheckoutPage)
									}
								>
									<TotalPayableWrapper
										$isStickyBar={false}
										$isTotalPayableSticky={false}
									>
										<div>{strings.CP_TOTAL_PAYABLE}</div>
										<div>{priceAsString}</div>
									</TotalPayableWrapper>
								</Conditional>
								<Conditional
									if={isBillableCurrencyBannerVisible}
								>
									<BillableCurrencyBanner
										id={bookingTgids[0]}
										isCrossSell={!isAddOnFlow}
										shouldTrackHomeCurrencyExperiment={
											shouldTrackHomeCurrencyExperiment
										}
									/>
								</Conditional>
								<Conditional
									if={!isIndividualBreakup && isCheckoutPage}
								>
									<TotalPayableWrapper
										$isTotalPayableSticky={
											isTotalPayableSticky
										}
										$isStickyBar={!isAddOnFlow}
										$enableStickyBottomBar={
											enableStickyBottomBar
										}
									>
										<div>{strings.CP_TOTAL_PAYABLE}</div>
										<div>{priceAsString}</div>
									</TotalPayableWrapper>
								</Conditional>
							</div>
						</Conditional>
						<div className='individual-breakup'>
							{selectedTgid && (
								<IndividualBreakupCard
									tgid={selectedTgid as string}
									elRef={elRef}
									tooltipRef={tooltipRef}
									isOverflowing={isOverflowing}
									showTimeSection={
										!isAddOnFlow ||
										String(bookingTgids?.[0]) ===
											String(selectedTgid)
									}
								/>
							)}
						</div>
					</div>
				</PopUpSlide>
			</StyledContainer>
		);
	},
);

CartOrderDetailsSwipeSheet.displayName = 'CartOrderDetailsSwipeSheet';

export { CartOrderDetailsSwipeSheet };
