import type { TouchEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { CloseIconWithoutBackground } from 'Assets/svg/checkout/CloseIcon';

import { useIsOverflowing } from 'Hooks/useIsOverflowing';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { ComboItinerarySheet } from './comboSheet';
import { DefaultFlowSheet } from './defaultFlowSheet';
import { TotalPayable } from './totalPayable';
import { ViewMoreOverlay } from './viewMoreOverlay';

const Header = styled.header`
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 1rem 1rem;
	padding-right: 1.5rem;
	border-bottom: 1px solid ${colors.GREY.E2};
	border-radius: 1.25rem 1.25rem 0 0;
`;

const Heading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY_DS.G2};
`;

const StyledContainer = styled.div`
	.overflow-container {
		position: relative;
		padding: 1rem;
		padding-bottom: 0;
		max-height: 28.75rem;
		overflow-y: auto;
	}
`;

export const ItinerarySwipeSheet = ({
	imageUrl,
	tourName,
	seatNumbers,
	isCombo,
	closeSwipeSheet,
	isOpen,
	id,
	isReserveNowPayLaterDisabled,
	isReserveNowPayLaterSelected,
	isRetryPage,
	isPaymentPage,
}: {
	isOpen: boolean;
	isCombo: boolean;
	imageUrl: string;
	tourName: string;
	id: string;
	seatNumbers?: string[];
	closeSwipeSheet: (position: string) => void;
	isReserveNowPayLaterDisabled?: boolean;
	isReserveNowPayLaterSelected?: boolean;
	isRetryPage?: boolean;
	isPaymentPage?: boolean;
}) => {
	const intl = useIntlAdapter();
	const [scrollTriggeredByUser, setScrollTriggeredByUser] = useState(false);
	const [scrollTriggeredByMachine, setScrollTriggeredByMachine] =
		useState(false);
	const timeoutInstanceRef = useRef<ReturnType<typeof setTimeout> | null>(
		null,
	);
	const tooltipRef = useRef<null | { closeTooltip: () => void }>(null);
	const totalPayableRef = useRef<HTMLDivElement | null>(null);
	const isDefaultTotalPayableSectionInView = useOnScreen({
		ref: totalPayableRef,
		options: {
			threshold: 0.25,
		},
	});
	const { elRef, isOverflowing } = useIsOverflowing({ isOpen });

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

	const clearTimeoutInstance = () => {
		if (timeoutInstanceRef.current) {
			clearTimeout(timeoutInstanceRef.current);
		}
	};

	const touchEventsClickHandler = (e: TouchEvent) => {
		if (elRef.current) {
			const hasScrolled = elRef.current.scrollTop > 0;
			if (isOverflowing && hasScrolled) {
				e.stopPropagation();
			}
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

	const showViewMoreButton = !isDefaultTotalPayableSectionInView;
	const showViewLessButton = !!(
		elRef.current && elRef.current?.scrollTop > 0
	);

	return (
		// this container does not require the role button as click is used to close any open tooltip inside & should not be targeted by readers
		<StyledContainer onClick={closeTooltip}>
			<PopUpSlide
				visible={isOpen}
				onClose={() => closeSwipeSheet('Overlay')}
				isSelectorModal
				fullHeight={false}
				allowTouchEvents
			>
				<Header>
					<Heading>
						{isRetryPage
							? intl.t('RETRY_PAYMENT.BOOKING_DETAILS')
							: intl.t('MWEB_CHECKOUT_PAGE.ORDER_DETAILS')}
					</Heading>
					<button
						onClick={() => closeSwipeSheet('Close Button')}
						data-qa-marker='ot-close'
					>
						<CloseIconWithoutBackground />
					</button>
				</Header>
				<div
					className='overflow-container'
					ref={elRef}
					onScroll={() => {
						setScrollTriggeredByUser(true);
					}}
					onTouchStart={touchEventsClickHandler}
					onTouchMove={touchEventsClickHandler}
					onTouchEnd={touchEventsClickHandler}
				>
					<RenderOneOf positionalConditions={[isCombo, true]}>
						<ComboItinerarySheet
							tourName={tourName}
							id={id}
							imageUrl={imageUrl}
							tooltipRef={tooltipRef}
						/>
						<DefaultFlowSheet
							seatNumbers={seatNumbers}
							id={id}
							tourName={tourName}
							imageUrl={imageUrl}
							tooltipRef={tooltipRef}
							isPaymentPage={isPaymentPage}
						/>
					</RenderOneOf>
					<TotalPayable
						id={id}
						isOverflowing={isOverflowing}
						isInView={isDefaultTotalPayableSectionInView}
						totalPayableRef={totalPayableRef}
						onPriceDetailsCallback={() => {
							if (!scrollTriggeredByUser) {
								setScrollTriggeredByMachine(true);
							}
						}}
						isReserveNowPayLaterDisabled={
							isReserveNowPayLaterDisabled
						}
						isReserveNowPayLaterSelected={
							isReserveNowPayLaterSelected
						}
						isPaymentPage={isPaymentPage}
					/>
				</div>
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
			</PopUpSlide>
		</StyledContainer>
	);
};
