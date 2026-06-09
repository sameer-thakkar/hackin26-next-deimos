import type { MutableRefObject, TouchEvent } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
import { useDiscountContext } from 'Components/desktop/bookingItineraryCard/hooks/useDiscountContext';
import { Discount } from 'Components/mobile/bookingItineraryCard/components/discount';
import { DefaultFlowSheet } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/defaultFlowSheet';
import { TotalPayable } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/totalPayable';
import { ViewMoreOverlay } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/viewMoreOverlay';

import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { getBookingPriceBreakup } from 'Utils/breakupUtils';
import { getDiscountedPrice } from 'Utils/crossSell/baseUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getBookingTgids, getSelectedTourId } from 'Utils/stateUtils';

const StyledContainer = styled.div<{ $hasFeeDiscountSection: boolean }>`
	height: 100%;
	max-height: 100%;
	overflow-y: auto;
	width: 100%;
	.discount-layout {
		${({ $hasFeeDiscountSection }) =>
			$hasFeeDiscountSection && `margin-top: 1rem !important;`}
	}
`;

export const IndividualBreakupCard = ({
	isOverflowing,
	tooltipRef,
	elRef,
	tgid,
	showTimeSection = true,
}: {
	tooltipRef: MutableRefObject<null | { closeTooltip: () => void }>;
	isOverflowing: boolean;
	elRef: MutableRefObject<null | HTMLDivElement>;
	tgid: string;
	showTimeSection: boolean;
}) => {
	const [tourPriceAsString, setTourPriceAsString] = useState('');
	const [customDiscountAsString, setCustomDiscountAsString] = useState('');
	const { bookingTgids } = useAppSelector(state => ({
		bookingTgids: getBookingTgids(state),
	}));
	const { getBookingCardInfo, isAddOnFlow } = useBookingCardCheckoutContext({
		id: tgid,
	});
	const { currency, breakup } = useBreakupContext({
		id: tgid,
	});
	const [scrollTriggeredByUser, setScrollTriggeredByUser] = useState(false);
	const [scrollTriggeredByMachine, setScrollTriggeredByMachine] =
		useState(false);
	const timeoutInstanceRef = useRef<ReturnType<typeof setTimeout> | null>(
		null,
	);
	const totalPayableRef = useRef<HTMLDivElement | null>(null);
	const isDefaultTotalPayableSectionInView = useOnScreen({
		ref: totalPayableRef,
		options: {
			threshold: 0.25,
		},
	});
	const showViewMoreButton = !isDefaultTotalPayableSectionInView;
	const showViewLessButton = !!(
		elRef.current && elRef.current?.scrollTop > 0
	);
	const { selectedTourId } = useAppSelector(state => ({
		selectedTourId: getSelectedTourId(state, tgid),
	}));

	const router = useRouter();
	const parentId = router?.query?.id;

	useEffect(() => {
		if (!breakup || !selectedTourId || !currency) return;
		const pricePayable =
			selectedTourId && getBookingPriceBreakup(breakup, selectedTourId);

		setTourPriceAsString(
			pricePayable &&
				formatPrice(
					isAddOnFlow || isParentTgid
						? pricePayable?.finalPrice
						: getDiscountedPrice(pricePayable?.finalPrice),
					currency,
				),
		);

		setCustomDiscountAsString(
			pricePayable &&
				formatPrice(
					pricePayable.finalPrice -
						getDiscountedPrice(pricePayable.finalPrice),
					currency,
				),
		);
	}, [breakup, currency, selectedTourId]);

	const isParentTgid = parentId === tgid;

	const touchEventsClickHandler = (e: TouchEvent) => {
		if (elRef.current) {
			const hasScrolled = elRef.current.scrollTop > 0;
			if (isOverflowing && hasScrolled) {
				e.stopPropagation();
			}
		}
	};
	const clearTimeoutInstance = () => {
		if (timeoutInstanceRef.current) {
			clearTimeout(timeoutInstanceRef.current);
		}
	};
	useEffect(() => {
		clearTimeoutInstance();
		if (scrollTriggeredByUser && scrollTriggeredByMachine) {
			timeoutInstanceRef.current = setTimeout(() => {
				setScrollTriggeredByMachine(false);
				setScrollTriggeredByUser(false);
			}, 500);
		}
		return clearTimeoutInstance;
	}, [scrollTriggeredByMachine, scrollTriggeredByUser]);

	const { hasFeeDiscountSection } = useDiscountContext({
		id: tgid,
		showTourIdBasedBreakup: true,
	});

	if (!tgid) return null;

	const { imageUrl, name: tourName } = getBookingCardInfo();

	return (
		<StyledContainer
			onTouchStart={touchEventsClickHandler}
			onTouchMove={touchEventsClickHandler}
			onTouchEnd={touchEventsClickHandler}
			ref={elRef}
			onScroll={() => {
				setScrollTriggeredByUser(true);
			}}
			$hasFeeDiscountSection={hasFeeDiscountSection}
		>
			<DefaultFlowSheet
				tourName={tourName}
				imageUrl={imageUrl}
				tooltipRef={tooltipRef}
				id={tgid}
				isCustomBreakupCard={!isParentTgid}
				showTourIdBasedBreakup={bookingTgids?.length > 1}
				showTimeSection={showTimeSection}
				isCrossSell={true}
			/>
			<Conditional if={!isParentTgid && !isAddOnFlow}>
				<Discount
					isMobile
					id={tgid}
					showCartDiscount={true}
					showInventoryDiscount={true}
					isCrossSell={true}
					isBreakupCard={true}
					showTourIdBasedBreakup={bookingTgids?.length > 1}
					customDiscountAsString={customDiscountAsString}
					discountAvailableClassName='discount-layout'
				/>
			</Conditional>
			<TotalPayable
				id={tgid}
				isOverflowing={isOverflowing}
				isInView={isDefaultTotalPayableSectionInView}
				totalPayableRef={totalPayableRef}
				tourPriceAsString={tourPriceAsString}
				isTourTotalPayableVisible
				isBillableCurrencyBannerVisible={false}
				isAddOn={isAddOnFlow}
				onPriceDetailsCallback={() => {
					if (!scrollTriggeredByUser) {
						setScrollTriggeredByMachine(true);
					}
				}}
			/>
			<Conditional
				if={
					isOverflowing &&
					!scrollTriggeredByUser &&
					(showViewMoreButton || showViewLessButton)
				}
			>
				<ViewMoreOverlay
					showViewMore={showViewMoreButton}
					showViewLess={showViewLessButton}
					scrollToTopOfContainer={() => {
						setScrollTriggeredByMachine(true);
						elRef.current?.scrollTo({
							top: 0,
							behavior: 'smooth',
						});
					}}
					scrollToBottomOfContainer={() => {
						setScrollTriggeredByMachine(true);
						totalPayableRef.current?.scrollIntoView({
							behavior: 'smooth',
						});
					}}
				/>
			</Conditional>
		</StyledContainer>
	);
};
