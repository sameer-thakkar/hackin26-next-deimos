import React, { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';
import styled, { css } from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import GenericDrawer from 'Containers/mobile/genericDrawer';

import Conditional from 'Components/common/conditional';
import SlimModal, {
	ModalContainer,
	ModalWrapper,
} from 'Components/desktop/genericSlimModal';

import { CalendarIcon } from 'Assets/svg/bookingPage';
import {
	PriceDecreaseIcon,
	PriceIncreaseIcon,
} from 'Assets/svg/desktop/bookingPage';

import { trackEvent } from 'Utils/analytics';
import { getBookingFlowUrl, getFlowType } from 'Utils/bookingFlowUtils';
import {
	getPriceProfile,
	getPricesWithSelections,
	getSelectSlotDateTimeString,
	isBroadwayShow,
} from 'Utils/bookingUtils';
import {
	getBookingPriceBreakupByPaxType,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getInventoryDiscount,
	getPriceDelta,
	getPricePayable,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { formatPrice as formatPriceUtil } from 'Utils/gen';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getBooking,
	getBreakup,
	getCurrentLanguageCode,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Container = styled.div`
	${ModalWrapper} {
		// width: 37.5rem;
		padding: 2.4rem;
	}
	${ModalContainer} {
		display: grid;
		row-gap: 2.4rem;
	}
`;

const Label = styled.div``;

const IconLabel = styled.div`
	display: grid;
	column-gap: 0.8rem;
	grid-template-columns: auto auto;
	align-items: center;
	${Label} {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
	}
`;

const HeadingContainer = styled.div`
	display: grid;
	row-gap: 0.4rem;
	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
	}
	div {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	}
`;

const IconHeadingWrapper = styled.div`
	display: grid;
	row-gap: 0.8rem;
	svg {
		height: 2.8rem;
		width: 2.8rem;
	}
	@media (max-width: 768px) {
		svg {
			height: 2.4rem;
			width: 2.4rem;
		}
	}
`;

const BreakupItem = styled.div<{ $isDiscount?: boolean; $emphasize?: boolean }>`
	display: grid;
	grid-auto-flow: column;
	justify-content: left;
	justify-content: space-between;
	${({ $isDiscount }) => $isDiscount && `color: ${colors.GREEN_3};`}
	${Label} {
		display: inline-block;
		${({ $emphasize }) =>
			$emphasize
				? getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)
				: getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
	}
`;

const Line = styled.div<{ $dashed?: boolean }>`
	border-bottom: 0.1rem ${colors.GREY_DS.G6};
	border-style: ${({ $dashed }) => ($dashed ? 'dashed' : 'solid')};
`;

const BreakupWrapper = styled.div`
	display: grid;
	row-gap: 1.6rem;
`;

const BreakupGroup = styled.div<{ $marginBottom?: string }>`
	display: grid;
	row-gap: 1.2rem;

	${({ $marginBottom }) =>
		$marginBottom && `margin-bottom: ${$marginBottom}`};
`;

const Button = styled.button`
	padding: 1.1rem 1.6rem;
	width: 100%;
	border-radius: 0.8rem;
	background-color: ${colors.BRAND_COLORS.PURPS};
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
`;

const SecondaryButton = styled.button`
	padding: 0;
	width: 100%;
	background-color: ${colors.WHITE};
	color: ${colors.GREY_DS.G3};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
`;

const LivePriceModalWrapper = styled.div`
	display: grid;
	row-gap: 2.4rem;

	@media (max-width: 768px) {
		padding: 2.4rem;
	}
`;

const drawerContainerStyles = css`
	z-index: 1000;
`;

const CTAWrapper = styled.div`
	display: grid;
	row-gap: 1.6rem;
	margin-top: 0.8rem;

	@media (max-width: 768px) {
		padding: 1.2rem 2.4rem 2.4rem;
		box-shadow: 0px -2px 12px rgba(84, 84, 84, 0.1);
	}
`;

const LivePriceModal = ({
	id,
	onCheckout,
	onClose,
}: {
	id: string;
	onCheckout: () => void;
	onClose: (args?: { noTrack?: boolean }) => void;
}) => {
	const {
		booking,
		priceProfile,
		breakup,
		pricing,
		product,
		lang,
		host,
		flowType,
	} = useSelector(state => {
		const booking = getBooking(state, id);
		const pricing = getPricing(state, id);
		const breakup = getBreakup(state, id);
		const product = getProduct(state, id);
		const lang = getCurrentLanguageCode(state);
		const priceProfile = getPriceProfile(pricing, booking);
		const host = getHost(state);
		const flowType = getFlowType(pricing, product);

		return {
			booking,
			priceProfile,
			breakup,
			product,
			pricing,
			lang,
			host,
			flowType,
		};
	});

	const selectPageUrl = useMemo(() => {
		let stage = null;
		switch (flowType) {
			case BOOKING_FLOW_TYPE.SEATMAP:
				stage = BOOKING_FLOW_STAGE.SEATMAP_SELECT;
				break;
			case BOOKING_FLOW_TYPE.SVG:
				stage = isBroadwayShow(id)
					? BOOKING_FLOW_STAGE.SELECT
					: BOOKING_FLOW_STAGE.SVG_SELECT;
				break;
			default:
				stage = BOOKING_FLOW_STAGE.SELECT;
		}

		const selectPageUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
		});
		return `${selectPageUrl}?${QUERY_PARAM.LIVE_PRICE_DISMISS}=true`;
	}, [flowType, lang, id]);

	useEffect(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.POPUP_VIEWED,
			[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Live Pricing',
			'Current Price': pricePayable + priceDelta,
			'New Price': pricePayable,
			'Price Delta': priceDelta,
		});
	}, []);
	const { selectedTourId } = booking;
	const pricesWithSelections = getPricesWithSelections(booking, priceProfile);
	const priceBreakupByPaxType = getBookingPriceBreakupByPaxType(
		breakup,
		selectedTourId,
	);
	const extraChargesList = getExtraChargesList(breakup);
	const currency = getCurrency(breakup);
	const dateTimeString = getSelectSlotDateTimeString(
		booking,
		pricing,
		product,
		lang,
	);
	const inventoryDiscount = getInventoryDiscount(breakup) as number;
	const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup) as number;
	const promoCodeDiscount = getDiscount(breakup) as number;
	const pricePayable = getPricePayable(breakup);
	const priceDelta = getPriceDelta(breakup);
	const discountLabel = isNonHeadoutWhitelabel({ host })
		? strings.CP_BREAKUP_SECTION_TYPES.DISCOUNT
		: strings.CMN_HEADOUT_DISCOUNT;
	const formatPrice = (price: number) => formatPriceUtil(price, currency);
	const hasFeeDiscountSection =
		inventoryDiscount > 0 || walletCreditsUsed > 0 || breakup?.usingCoupon;
	const hasPriceIncreased = priceDelta > 0;

	const ParentComponent = PlatformUtils.isDesktop()
		? SlimModal
		: GenericDrawer;
	const IconComponent = hasPriceIncreased
		? PriceIncreaseIcon
		: PriceDecreaseIcon;

	const onContinue = () => {
		if (onCheckout) onCheckout();
		onClose({ noTrack: true });
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.POPUP_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: EN.CONTINUE,
			'Current Price': pricePayable + priceDelta,
			'New Price': pricePayable,
			'Price Delta': priceDelta,
		});
	};

	const onPickAnotherDate = () => {
		onClose({ noTrack: true });
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.POPUP_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: EN.PICK_ANOTHER_DATE,
			'Current Price': pricePayable + priceDelta,
			'New Price': pricePayable,
			'Price Delta': priceDelta,
		});
	};

	return (
		<Container>
			<ParentComponent
				onClose={onClose}
				{...(!PlatformUtils.isDesktop() && {
					$containerStyles: drawerContainerStyles,
				})}
			>
				<LivePriceModalWrapper>
					<IconHeadingWrapper>
						<IconComponent />
						<HeadingContainer>
							<h2>
								{hasPriceIncreased
									? strings.LIVE_PRICE.PRICE_INCREASE.TITLE
									: strings.formatString(
											strings.LIVE_PRICE.PRICE_DECREASE
												.TITLE,
											formatPrice(Math.abs(priceDelta)),
									  )}
							</h2>
							<div>
								{hasPriceIncreased
									? strings.formatString(
											strings.LIVE_PRICE.PRICE_INCREASE
												.SUB_TEXT,
											formatPrice(Math.abs(priceDelta)),
									  )
									: strings.LIVE_PRICE.PRICE_DECREASE
											.SUB_TEXT}
							</div>
						</HeadingContainer>
					</IconHeadingWrapper>
					<BreakupWrapper>
						<BreakupGroup $marginBottom='.4rem'>
							<BreakupItem>
								<IconLabel>
									<CalendarIcon />
									<Label>{dateTimeString}</Label>
								</IconLabel>
							</BreakupItem>
							<Line />
						</BreakupGroup>

						<BreakupGroup>
							{pricesWithSelections.map((priceObject, index) => {
								const { listingPrice } =
									priceBreakupByPaxType[priceObject.type];
								return (
									<BreakupItem key={index}>
										<Label>
											{priceObject.number}{' '}
											{priceObject.displayName ||
												priceObject.type}
										</Label>
										<Label>
											{formatPrice(listingPrice)}
										</Label>
									</BreakupItem>
								);
							})}
						</BreakupGroup>

						{extraChargesList.map(
							(
								item: { name: string; value: number },
								index: number,
							) => {
								const { name: itemName, value } = item;

								return (
									<BreakupItem key={index}>
										<Label>{itemName}</Label>
										<Label>{formatPrice(value)}</Label>
									</BreakupItem>
								);
							},
						)}

						<Conditional if={hasFeeDiscountSection}>
							<Line $dashed />
						</Conditional>

						<Conditional if={inventoryDiscount > 0}>
							<BreakupItem $isDiscount>
								<Label>{discountLabel}</Label>
								<Label>-{formatPrice(inventoryDiscount)}</Label>
							</BreakupItem>
						</Conditional>

						<Conditional if={walletCreditsUsed > 0}>
							<BreakupItem $isDiscount>
								<Label>{strings.PMPCMN_WALLET_USED}</Label>
								<Label>-{formatPrice(walletCreditsUsed)}</Label>
							</BreakupItem>
						</Conditional>

						<Conditional if={breakup?.usingCoupon}>
							<BreakupItem $isDiscount>
								<Label>{strings.CMN_PROMO_CODE}</Label>
								<Label>-{formatPrice(promoCodeDiscount)}</Label>
							</BreakupItem>
						</Conditional>

						<Line />

						<BreakupItem $emphasize>
							<Label>{strings.CP_TOTAL_PAYABLE}</Label>
							<Label>{formatPrice(pricePayable)}</Label>
						</BreakupItem>
					</BreakupWrapper>
				</LivePriceModalWrapper>
				<CTAWrapper>
					<Button onClick={onContinue}>{strings.CONTINUE}</Button>
					<Conditional if={hasPriceIncreased}>
						<SecondaryButton onClick={onPickAnotherDate}>
							<Link href={selectPageUrl}>
								<a className='block'>
									{strings.PICK_ANOTHER_DATE}
								</a>
							</Link>
						</SecondaryButton>
					</Conditional>
				</CTAWrapper>
			</ParentComponent>
		</Container>
	);
};

export default LivePriceModal;
