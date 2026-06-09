import React, { useEffect, useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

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

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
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
import { formatPrice as formatPriceUtil } from 'Utils/currencyUtils';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import {
	getBooking,
	getBreakup,
	getCurrentLanguageCode,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LinkWrapper from './linkWrapper';

const Container = styled.div`
	${ModalWrapper} {
		// width: 23.4375rem;
		padding: 1.5rem;
	}
	${ModalContainer} {
		display: grid;
		row-gap: 1.5rem;
	}
`;

const Label = styled.div``;

const IconLabel = styled.div`
	display: grid;
	column-gap: 0.5rem;
	grid-template-columns: auto auto;
	align-items: center;
	${Label} {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
	}
`;

const HeadingContainer = styled.div`
	display: grid;
	row-gap: 0.25rem;
	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
	}
	div {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	}
`;

const IconHeadingWrapper = styled.div`
	display: grid;
	row-gap: 0.5rem;
	svg {
		height: 1.75rem;
		width: 1.75rem;
	}
	@media (max-width: 768px) {
		svg {
			height: 1.5rem;
			width: 1.5rem;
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
	border-bottom: 0.0625rem ${colors.GREY_DS.G6};
	border-style: ${({ $dashed }) => ($dashed ? 'dashed' : 'solid')};
`;

const BreakupWrapper = styled.div`
	display: grid;
	row-gap: 1rem;
`;

const BreakupGroup = styled.div<{ $marginBottom?: string }>`
	display: grid;
	row-gap: 0.75rem;

	${({ $marginBottom }) =>
		$marginBottom && `margin-bottom: ${$marginBottom}`};
`;

const Button = styled.button`
	padding: 0.6875rem 1rem;
	width: 100%;
	border-radius: 0.5rem;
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
	row-gap: 1.5rem;

	@media (max-width: 768px) {
		padding: 1.5rem;
	}
`;

const drawerContainerStyles = css`
	z-index: 1000;
`;

const CTAWrapper = styled.div`
	display: grid;
	row-gap: 1rem;
	margin-top: 0.5rem;

	@media (max-width: 768px) {
		padding: 0.75rem 1.5rem 1.5rem;
		box-shadow: 0px -2px 12px rgba(84, 84, 84, 0.1);
	}
`;

const LivePriceModal = ({
	id,
	onCheckout,
	onClose,
	isDesktop = false,
	isPaymentRetryPage = false,
}: {
	id: string;
	onCheckout: () => void;
	onClose: (args?: { noTrack?: boolean }) => void;
	isDesktop?: boolean;
	isPaymentRetryPage?: boolean;
}) => {
	const intl = useIntlAdapter();
	const {
		booking,
		priceProfile,
		breakup,
		pricing,
		lang,
		host,
		product,
		paxTypes,
	} = useAppSelector(state => {
		const booking = getBooking(state, id);
		const pricing = getPricing(state, id);
		const breakup = getBreakup(state);
		const product = getProduct(state, id);
		const lang = getCurrentLanguageCode(state);
		const priceProfile = getPriceProfile(pricing, booking);
		const host = getHost(state);
		const paxTypes = getAllPaxTypes(state);

		return {
			booking,
			priceProfile,
			breakup,
			product,
			pricing,
			lang,
			host,
			paxTypes,
		};
	});

	const selectPageUrl = useMemo(() => {
		let stage = null;
		switch (product?.flowType) {
			case BOOKING_FLOW_TYPE.SEATMAP:
				stage = BOOKING_FLOW_STAGE.SEATMAP_VARIANT;
				break;
			case BOOKING_FLOW_TYPE.SVG: {
				const svgStage = isDesktop
					? BOOKING_FLOW_STAGE.SVG_VARIANT
					: BOOKING_FLOW_STAGE.SVG_SELECT;

				stage = isBroadwayShow(id)
					? BOOKING_FLOW_STAGE.SELECT
					: svgStage;
				break;
			}
			default:
				stage = BOOKING_FLOW_STAGE.SELECT;
		}

		const selectPageUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
		});
		return `${selectPageUrl}?${QUERY_PARAM.LIVE_PRICE_DISMISS}=true`;
	}, [product?.flowType, id, lang, isDesktop]);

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
	const pricesWithSelections = getPricesWithSelections(
		booking,
		pricing,
		priceProfile,
		paxTypes,
	);
	const priceBreakupByPaxType = getBookingPriceBreakupByPaxType(
		breakup,
		selectedTourId,
	);
	const extraChargesList = getExtraChargesList(breakup);
	const currency = getCurrency(breakup);
	const dateTimeString = getSelectSlotDateTimeString(booking, pricing, lang);
	const inventoryDiscount = getInventoryDiscount(breakup) as number;
	const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup) as number;
	const promoCodeDiscount = getDiscount(breakup) as number;
	const pricePayable = getPricePayable(breakup);
	const priceDelta = getPriceDelta(breakup);
	const discountLabel = isNonHeadoutWhitelabel({ host })
		? intl.t('CP_BREAKUP_SECTION_TYPES.DISCOUNT')
		: intl.t('CMN_HEADOUT_DISCOUNT');
	const formatPrice = (price: number) => formatPriceUtil(price, currency);
	const hasFeeDiscountSection =
		inventoryDiscount > 0 || walletCreditsUsed > 0 || breakup?.usingCoupon;
	const hasPriceIncreased = priceDelta > 0;

	const ParentComponent = isDesktop ? SlimModal : GenericDrawer;
	const IconComponent = hasPriceIncreased
		? PriceIncreaseIcon
		: PriceDecreaseIcon;

	const onContinue = () => {
		if (onCheckout) onCheckout();
		onClose({ noTrack: true });
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.POPUP_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: intl.t('CONTINUE'),
			'Current Price': pricePayable + priceDelta,
			'New Price': pricePayable,
			'Price Delta': priceDelta,
		});
	};

	const onPickAnotherDate = () => {
		onClose({ noTrack: true });
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.POPUP_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: intl.t('PICK_ANOTHER_DATE'),
			'Current Price': pricePayable + priceDelta,
			'New Price': pricePayable,
			'Price Delta': priceDelta,
		});
	};

	return (
		<Container>
			<ParentComponent
				onClose={onClose}
				{...(!isDesktop && {
					$containerStyles: drawerContainerStyles,
				})}
			>
				<LivePriceModalWrapper>
					<IconHeadingWrapper>
						<IconComponent />
						<HeadingContainer>
							<h2>
								{hasPriceIncreased
									? intl.t('LIVE_PRICE.PRICE_INCREASE.TITLE')
									: intl.formatMessage(
											'LIVE_PRICE.PRICE_DECREASE.TITLE',
											formatPrice(Math.abs(priceDelta)),
									  )}
							</h2>
							<div>
								{hasPriceIncreased
									? intl.formatMessage(
											'LIVE_PRICE.PRICE_INCREASE.SUB_TEXT',
											formatPrice(Math.abs(priceDelta)),
									  )
									: intl.t(
											'LIVE_PRICE.PRICE_DECREASE.SUB_TEXT',
									  )}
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
								<Label>{intl.t('DISCOUNT.CREDITS')}</Label>
								<Label>-{formatPrice(walletCreditsUsed)}</Label>
							</BreakupItem>
						</Conditional>

						<Conditional if={breakup?.usingCoupon}>
							<BreakupItem $isDiscount>
								<Label>{intl.t('DISCOUNT.PROMO')}</Label>
								<Label>-{formatPrice(promoCodeDiscount)}</Label>
							</BreakupItem>
						</Conditional>

						<Line />

						<BreakupItem $emphasize>
							<Label>{intl.t('CP_TOTAL_PAYABLE')}</Label>
							<Label>{formatPrice(pricePayable)}</Label>
						</BreakupItem>
					</BreakupWrapper>
				</LivePriceModalWrapper>
				<CTAWrapper>
					<Button onClick={onContinue}>{intl.t('CONTINUE')}</Button>
					<Conditional if={hasPriceIncreased}>
						<SecondaryButton onClick={onPickAnotherDate}>
							<LinkWrapper
								url={selectPageUrl}
								isExternalLink={isPaymentRetryPage}
								openExternalLinkInNewTab={false}
								prefetch
								className='block'
							>
								{intl.t('PICK_ANOTHER_DATE')}
							</LinkWrapper>
						</SecondaryButton>
					</Conditional>
				</CTAWrapper>
			</ParentComponent>
		</Container>
	);
};

export default LivePriceModal;
