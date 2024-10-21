import React, {
	MutableRefObject,
	TouchEvent,
	useEffect,
	useRef,
	useState,
} from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { DefaultFlowSheet } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/defaultFlowSheet';
import { TotalPayable } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/totalPayable';
import { ViewMoreOverlay } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/viewMoreOverlay';

import useOnScreen from 'Hooks/useOnScreen';
import { getBookingTgids } from 'Utils/stateUtils';

const StyledContainer = styled.div`
	height: 100%;
	max-height: 100%;
	overflow-y: auto;
	width: 100%;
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
	const { bookingTgids } = useSelector(state => ({
		bookingTgids: getBookingTgids(state),
	}));
	const { getBookingCardInfo } = useBookingCardCheckoutContext({ id: tgid });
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
		>
			<DefaultFlowSheet
				tourName={tourName}
				imageUrl={imageUrl}
				tooltipRef={tooltipRef}
				id={tgid}
				showTourIdBasedBreakup={bookingTgids?.length > 1}
				showTimeSection={showTimeSection}
			/>
			<TotalPayable
				id={tgid}
				isOverflowing={isOverflowing}
				isInView={isDefaultTotalPayableSectionInView}
				totalPayableRef={totalPayableRef}
				isTourTotalPayableVisible
				isBillableCurrencyBannerVisible={false}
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
