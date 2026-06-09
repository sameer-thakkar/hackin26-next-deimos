import { type ReactNode, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import TermsSection from 'Containers/common/termsSection';

import Conditional from 'Components/common/conditional';
import { CurrencyChangeInfoIcon } from 'Components/common/currencyChangeInfo/CurrencyChangeInfoIcon';
import { LivePriceStripContainer } from 'Components/common/iconTextStrip';
import LinkCTA from 'Components/common/linkCTA';
import LivePriceDisclaimer from 'Components/common/livePriceDisclaimer';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import RenderOneOf from 'Components/common/renderOneOf';
import SkeletonLoader from 'Components/common/skeletonLoader';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import { VendorDetailCard } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/vendorDetailCard';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useItineraryInfo } from 'Hooks/useItineararyInfo';
import type { TSupplyPartnersLegalInfo } from 'Hooks/useSupplyPartnersLegalInfo';
import { useSupplyPartnersLegalInfo } from 'Hooks/useSupplyPartnersLegalInfo';
import { getVendorIdsForTours } from 'Utils/bookingUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getBreakupFetchingStatus, getHost } from 'Utils/stateUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TPaymentMethod } from 'Constants/constants';
import {
	CREDITS_TERMS_AND_CONDITIONS_LINK,
	PAGE_TYPE,
} from 'Constants/constants';
import { QA_MARKERS } from 'Constants/qaMarkers';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { useBreakupContext } from '../hooks/useBreakupContext';
import { useCardCurrencyCharge } from '../hooks/useCardCurrencyCharge';
import { useSummaryCheckoutContext } from '../hooks/useSummaryCheckoutContext';
import { useTermsAndConditionContext } from '../hooks/useTermsAndConditionContext';
import type { SummaryVariant } from '../types';

import { getBillableCurrencyMessageAndDescription } from './billableCurrencyUtil';
import { OnlyPriceSummary } from './OnlyPriceSummary';

const Layout = styled.div<{ $showBorder?: boolean }>`
	${getRemValuesForStyling({
		'padding-top': 16,
		'padding-bottom': 16,
	})}

	border-top: ${({ $showBorder }) =>
		$showBorder && `1px solid ${colors.GREY_DS.G6}`};
`;

const FlexLayout = styled.div`
	display: flex;
	justify-content: space-between;
`;

const ColumnLayoutWithGap = styled(FlexLayout)<{ $showBorderTop?: boolean }>`
	flex-direction: column;
	gap: 0.75rem;
	${({ $showBorderTop }) =>
		$showBorderTop && `border-top: 1px solid ${colors.GREY_DS.G6};`}

	${getRemValuesForStyling({
		'padding-top': 16,
		'padding-inline': 16,
	})}
`;

const Spacing = styled.div`
	display: flex;
	flex-direction: column;
	gap: 6px;
	${getRemValuesForStyling({
		'padding-inline': 16,
	})}
`;

const StyledText = styled.div<{ $useRnplColor?: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${({ $useRnplColor }) =>
		$useRnplColor ? 'rgba(2, 129, 156, 1)' : colors.GREY['44']};
`;

export const billableCurrencyStyles = css({
	textStyle: 'ui.label.regular',
	color: 'semantic.text.grey.3',
	display: 'flex',
	gap: 'space.4',
	alignItems: 'center',
});

const LivePricingContainer = styled.div<{
	$isLivePricingDisclaimerVisible: boolean;
}>`
	margin-top: 1rem;
	margin-bottom: 1rem;
	${getRemValuesForStyling({
		'padding-inline': 16,
	})}

	${({ $isLivePricingDisclaimerVisible }) =>
		$isLivePricingDisclaimerVisible &&
		`margin-top: 0.75rem; margin-left: -1rem; margin-right: -1rem; border-bottom: 1px solid ${colors.GREY_DS.G6};`}

	${LivePriceStripContainer} {
		background: linear-gradient(
			90deg,
			${colors.GREY.F8} 0%,
			rgba(248, 248, 248, 0) 100%
		);

		& > div {
			line-height: 1.25rem;
			color: ${colors.GREY['66']};
		}
	}
`;

const BottomSpacing = styled.div<{
	$applyStyles?: boolean;
}>`
	${({ $applyStyles }) => $applyStyles && `margin-bottom: 16px;`}
`;

const partnerInfoLabel = css({
	textStyle: 'ui.label.small',
	display: 'block',
	color: 'semantic.text.grey.3',
	cursor: 'revert',

	'& div:hover': {
		color: 'semantic.text.grey.3 !important',
	},
	'& div': {
		display: 'inline-block',
	},
});

const inlineEl = css({
	display: 'inline',
	textAlign: 'left',

	'& > *': {
		display: 'inline',
	},
});

export const Summary = ({
	onBookNowClick,
	bookButtonText,
	isOnSelectPage,
	paymentMethod,
	isCombo,
	minNumberofPax,
	productTags,
	hasFeeDiscountSection,
	hidePricingBlock = false,
	livePricingSupported,
	clickToActionLoadingState = false,
	validateBookingRequest,
	getBookingRequest,
	paypalOnClick,
	onPaymentCapture,
	id,
	variant,
	isReserveNowPayLaterSelected,
	isRetryFlow,
	onCancelBooking,
	isPaymentPage,
	shouldRedirectToRetryPage,
	resetBookingResponseOnError,
}: {
	onBookNowClick: () => void;
	bookButtonText: string;
	isOnSelectPage?: boolean;
	paymentMethod?: TPaymentMethod;
	isCombo: boolean;
	minNumberofPax: number;
	productTags?: any;
	hasFeeDiscountSection: boolean;
	hidePricingBlock?: boolean;
	livePricingSupported?: string;
	clickToActionLoadingState?: boolean;
	validateBookingRequest?: () => { isValid: boolean; error: any } | undefined;
	getBookingRequest?: () => any;
	paypalOnClick?: (
		position: string,
		applePaySession?: any,
	) => Promise<unknown> | undefined;
	onPaymentCapture?: () => void;
	id: string;
	variant?: SummaryVariant;
	isReserveNowPayLaterSelected?: boolean;
	isRetryFlow?: boolean;
	onCancelBooking?: () => void;
	isPaymentPage?: boolean;
	shouldRedirectToRetryPage?: boolean;
	resetBookingResponseOnError?: boolean;
}) => {
	const intl = useIntlAdapter();
	const {
		lang,
		isDeactivated,
		hasValidSelections,
		maxPaxException,
		pricing,
		booking,
	} = useSummaryCheckoutContext({
		isCombo,
		minNumberofPax,
		id,
	});
	const { host, isBreakupLoading } = useAppSelector(state => ({
		host: getHost(state),
		isBreakupLoading: getBreakupFetchingStatus(state),
	}));

	const {
		priceAsString,
		billableCurrency,
		billablePriceAsString,
		currency,
		breakup,
		userBillableCurrencyCode,
		userBillablePriceAsString,
		userBillableCurrency,
		userBillablePriceV2,
	} = useBreakupContext({ id });
	const { pricePayableAsString: pricePayableAsStringFromItinerary } =
		useItineraryInfo({ id });
	const { pricePayableToday: rnplPricePayableToday } = useRnpl();
	const { currencyName: billableCurrencyName, code: billableCurrencyCode } =
		billableCurrency ?? {};
	const { code: currencyCode } = currency ?? {};
	const showUserBillableCurrency = currencyCode !== userBillableCurrencyCode;

	const { isCardCurrencyChargeExperimentTreatment } = useCardCurrencyCharge({
		hasFeeDiscountSection,
	});

	const { showTermsSection } = useTermsAndConditionContext({ id });

	const [isLivePricingDisclaimerVisible, toggleLivePricingDisclaimer] =
		useState(false);

	const isLivePricingEnabled = checkIsLivePricingEnabled(
		PAGE_TYPE.CHECKOUT,
		livePricingSupported,
	);

	const vendorIds = getVendorIdsForTours(isCombo, pricing, booking);
	const {
		isSupplyPartnersInfoLoading,
		supplyPartnersLegalInfo,
		getSupplyPartnersFormattedName,
	} = useSupplyPartnersLegalInfo({
		vendorIds: Array.isArray(vendorIds) ? vendorIds : [vendorIds],
		shouldFetchPartnerDetails: !isOnSelectPage,
	});

	const getMessageWithTooltip = (
		message: string | null,
		desc: ReactNode | null,
	) => {
		if (isBreakupLoading && isCardCurrencyChargeExperimentTreatment) {
			return (
				<SkeletonLoader
					width='6.625rem'
					height='1rem'
					borderRadius='4px'
				/>
			);
		}

		return (
			<PriceBreakupItemTooltip
				tooltipHTML={<LP className='block'>{desc}</LP>}
				tooltipType='billable currency'
				trackMultiple
			>
				<div className={billableCurrencyStyles}>
					<div>{message}</div>
					<div>
						<CurrencyChangeInfoIcon />
					</div>
				</div>
			</PriceBreakupItemTooltip>
		);
	};

	const getVendorDetailsWithTooltip = () => (
		<div className={partnerInfoLabel}>
			{`${intl.t('PARTNER_INFO.SUPPLIED_BY')} `}
			<PriceBreakupItemTooltip
				tooltipHTML={
					<div
						className={css({
							display: 'flex',
							flexDirection: 'column',
							maxHeight: '25rem',
							overflowY: 'auto',
							gap: 'space.12',
						})}
					>
						<div
							className={css({
								textStyle: 'para.small',
							})}
						>
							{intl
								.t('PARTNER_INFO.SUPPLIED_BY')
								.toLocaleUpperCase()}
						</div>
						<div
							className={css({
								display: 'flex',
								flexDirection: 'column',
								gap: 'space.16',
							})}
						>
							{supplyPartnersLegalInfo?.map(vendor => (
								<VendorDetailCard
									vendor={vendor}
									key={vendor.vendorId}
								/>
							))}
						</div>
					</div>
				}
				tooltipType='SP Details'
				trackMultiple
			>
				<LinkCTA
					as='div'
					text={getSupplyPartnersFormattedName(
						supplyPartnersLegalInfo as TSupplyPartnersLegalInfo[],
					)}
					size='small'
					className={inlineEl}
				/>
			</PriceBreakupItemTooltip>
		</div>
	);

	if (variant === 'onlyPrice') {
		return (
			<OnlyPriceSummary
				productID={id}
				onBookNowClick={onBookNowClick}
				bookButtonText={bookButtonText}
				paymentMethod={paymentMethod}
				isOnSelectPage={isOnSelectPage}
				clickToActionLoadingState={clickToActionLoadingState}
				validateBookingRequest={validateBookingRequest}
				getBookingRequest={getBookingRequest}
				paypalOnClick={paypalOnClick}
				onPaymentCapture={onPaymentCapture}
				lang={lang}
				maxPaxException={maxPaxException}
				shouldRedirectToRetryPage={shouldRedirectToRetryPage}
				isDeactivated={isDeactivated() || !hasValidSelections()}
				resetBookingResponseOnError={resetBookingResponseOnError}
			/>
		);
	}

	const { toolTipMessage, toolTipDescription } =
		getBillableCurrencyMessageAndDescription({
			intl,
			showUserBillableCurrency,
			userBillableCurrency,
			userBillableCurrencyCode,
			userBillablePriceAsString,
			billableCurrency,
			billableCurrencyCode,
			billableCurrencyName,
			billablePriceAsString,
			isPayLater: !!isReserveNowPayLaterSelected,
			userBillablePriceV2,
			isCardCurrencyChargeEnabled:
				isCardCurrencyChargeExperimentTreatment,
		});

	return (
		<Layout $showBorder={!hasFeeDiscountSection}>
			<Conditional if={!hidePricingBlock}>
				<Spacing
					className={
						isReserveNowPayLaterSelected
							? css({
									paddingBottom: 'space.16',
							  })
							: ''
					}
				>
					<FlexLayout
						data-qa-marker={
							QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD
								.TOTAL_PAYABLE
						}
					>
						<StyledText>{intl.t('CP_TOTAL_PAYABLE')}</StyledText>
						<StyledText>
							{isPaymentPage
								? pricePayableAsStringFromItinerary
								: priceAsString}
						</StyledText>
					</FlexLayout>
					<Conditional
						if={
							(billableCurrencyCode !== currencyCode ||
								showUserBillableCurrency) &&
							!isPaymentPage
						}
					>
						{getMessageWithTooltip(
							toolTipMessage,
							toolTipDescription,
						)}
					</Conditional>
				</Spacing>
				<Conditional if={isReserveNowPayLaterSelected}>
					<div
						className={css({
							borderTop: '1px dashed rgba(226, 226, 226, 1)',
							padding: 'space.16',
							paddingBottom: 0,
						})}
					>
						<FlexLayout>
							<StyledText
								data-qa-marker='rnpl-checkout-payable-today'
								$useRnplColor
							>
								{intl.t('RESERVE_NOW_PAY_LATER.PAYABLE_TODAY')}
							</StyledText>
							<StyledText
								data-qa-marker='rnpl-checkout-payable-today-price'
								$useRnplColor
							>
								{rnplPricePayableToday}
							</StyledText>
						</FlexLayout>
					</div>
				</Conditional>
				<RenderOneOf
					positionalConditions={[
						isLivePricingEnabled,
						!isLivePricingEnabled,
					]}
					noDefault
				>
					<LivePricingContainer
						$isLivePricingDisclaimerVisible={
							isLivePricingDisclaimerVisible
						}
					>
						<LivePriceDisclaimer
							breakup={breakup}
							onLivePricingChange={toggleLivePricingDisclaimer}
						/>
					</LivePricingContainer>

					<BottomSpacing
						$applyStyles={showTermsSection && !isOnSelectPage}
					/>
				</RenderOneOf>
			</Conditional>
			<ColumnLayoutWithGap
				$showBorderTop={showTermsSection && !isOnSelectPage}
			>
				<div
					className={css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.4',
					})}
				>
					{!isSupplyPartnersInfoLoading &&
						supplyPartnersLegalInfo &&
						!isOnSelectPage &&
						supplyPartnersLegalInfo.length > 0 && (
							<div
								className={css({
									zIndex: 103, // z-index of 102 is already set on the discount strip, 103 is set on this tooltip
								})}
							>
								{getVendorDetailsWithTooltip()}
							</div>
						)}
					<Conditional if={showTermsSection && !isOnSelectPage}>
						<TermsSection
							productTags={productTags}
							headoutCreditsTermsLink={
								CREDITS_TERMS_AND_CONDITIONS_LINK
							}
							host={host}
							addBottomMargin
						/>
					</Conditional>
				</div>
				<div>
					<CheckoutBookButton
						lang={lang}
						onBookNowClick={onBookNowClick}
						bookButtonText={
							isReserveNowPayLaterSelected
								? intl.formatMessage(
										'RESERVE_NOW_PAY_LATER.BOOK_NOW_AT',
										rnplPricePayableToday,
								  )
								: bookButtonText
						}
						showLock={
							!isOnSelectPage && !isRetryFlow && !isPaymentPage
						}
						paymentMethod={paymentMethod}
						deactivated={
							(isDeactivated() || !hasValidSelections()) &&
							!isPaymentPage
						}
						clickToActionLoadingState={clickToActionLoadingState}
						validateBookingRequest={validateBookingRequest}
						getBookingRequest={getBookingRequest}
						paypalOnClick={paypalOnClick}
						onPaymentCapture={onPaymentCapture}
						maxPaxException={maxPaxException}
						position='Itinerary Card'
						shouldRedirectToRetryPage={shouldRedirectToRetryPage}
					/>
					<Conditional if={isRetryFlow}>
						<Button
							as='button'
							size='medium'
							primaryText={intl.t(
								'RETRY_PAYMENT.CANCEL_BOOKING_CTA',
							)}
							btnType='transparent'
							state='default'
							onClick={onCancelBooking}
						/>
					</Conditional>
				</div>
			</ColumnLayoutWithGap>
		</Layout>
	);
};
