import { useState } from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import TermsSection from 'Containers/common/termsSection';

import Conditional from 'Components/common/conditional';
import { LivePriceStripContainer } from 'Components/common/iconTextStrip';
import LivePriceDisclaimer from 'Components/common/livePriceDisclaimer';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import RenderOneOf from 'Components/common/renderOneOf';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';

import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getHost } from 'Utils/stateUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import {
	CREDITS_TERMS_AND_CONDITIONS_LINK,
	PAGE_TYPE,
} from 'Constants/constants';
import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { useBreakupContext } from '../hooks/useBreakupContext';
import { useSummaryCheckoutContext } from '../hooks/useSummaryCheckoutContext';
import { useTermsAndConditionContext } from '../hooks/useTermsAndConditionContext';

const Layout = styled.div<{ $showBorder?: boolean }>`
	${getRemValuesForStyling({
		'padding-top': 16,
		'padding-bottom': 16,
		'margin-left': 16,
		'margin-right': 16,
	})}

	border-top: ${({ $showBorder }) =>
		$showBorder && `1px solid ${colors.GREY_DS.G6}`};
`;

const FlexLayout = styled.div`
	display: flex;
	justify-content: space-between;
`;

const ColumnLayoutWithGap = styled(FlexLayout)`
	flex-direction: column;
	gap: 1rem;
`;

const Spacing = styled.div`
	display: flex;
	flex-direction: column;
	gap: 6px;
`;

const Text = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
`;

const BillableCurrency = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL)}
	color: ${colors.GREY['88']};
	text-decoration: underline;
`;

const LivePricingContainer = styled.div<{
	$isLivePricingDisclaimerVisible: boolean;
}>`
	margin-top: 1rem;
	margin-bottom: 1rem;
	border-bottom: 1px solid ${colors.GREY_DS.G6};

	${({ $isLivePricingDisclaimerVisible }) =>
		$isLivePricingDisclaimerVisible &&
		'margin-top: 0.75rem; margin-left: -1rem; margin-right: -1rem;'}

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

const BottomSpacing = styled.div`
	${getRemValuesForStyling({
		'margin-bottom': 20,
	})}
`;

export const Summary = ({
	onBookNowClick,
	bookButtonLockStatus,
	bookButtonText,
	isOnSelectPage,
	paymentMethod,
	flowType,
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
}: {
	onBookNowClick: () => void;
	bookButtonLockStatus: boolean;
	bookButtonText: string;
	isOnSelectPage?: boolean;
	paymentMethod: string;
	flowType: string;
	isCombo: boolean;
	minNumberofPax: number;
	productTags?: any;
	hasFeeDiscountSection: boolean;
	hidePricingBlock?: boolean;
	livePricingSupported?: string;
	clickToActionLoadingState?: boolean;
	validateBookingRequest?: () => any;
	getBookingRequest?: () => any;
	paypalOnClick?: (...arg: any) => Promise<any> | void;
	onPaymentCapture?: () => void;
	id: string;
}) => {
	const { lang, isDeactivated, hasValidSelections } =
		useSummaryCheckoutContext({
			isCombo,
			minNumberofPax,
			id,
		});
	const { host } = useSelector(state => ({
		host: getHost(state),
	}));

	const { priceAsString, billableCurrency, currency, breakup } =
		useBreakupContext({ id });

	const { showTermsSection } = useTermsAndConditionContext({ id });

	const [isLivePricingDisclaimerVisible, toggleLivePricingDisclaimer] =
		useState(false);

	const isLivePricingEnabled = checkIsLivePricingEnabled(
		PAGE_TYPE.CHECKOUT,
		livePricingSupported,
	);

	return (
		<Layout $showBorder={!hasFeeDiscountSection}>
			<Conditional if={!hidePricingBlock}>
				<Spacing>
					<FlexLayout
						data-qa-marker={
							QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD
								.TOTAL_PAYABLE
						}
					>
						<Text>{strings.CP_TOTAL_PAYABLE}</Text>
						<Text>{priceAsString}</Text>
					</FlexLayout>
					<Conditional if={billableCurrency?.code !== currency?.code}>
						<PriceBreakupItemTooltip
							tooltipHTML={
								<LP className='block'>
									{strings.formatString(
										strings.CP_BILLABLE.DESCRIPTION,
										<b>{`${currency?.currencyName} (${currency?.code})`}</b>,
										<b>{`${billableCurrency?.currencyName} (${billableCurrency?.code})`}</b>,
									)}
								</LP>
							}
							tooltipType='billable currency'
							trackMultiple
						>
							<BillableCurrency>
								{billableCurrency
									? strings.formatString(
											strings.CP_BILLABLE.CURRENCY,
											billableCurrency?.code,
									  )
									: null}
							</BillableCurrency>
						</PriceBreakupItemTooltip>
					</Conditional>
				</Spacing>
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
					<BottomSpacing />
				</RenderOneOf>
			</Conditional>
			<ColumnLayoutWithGap>
				<CheckoutBookButton
					lang={lang}
					className='product-checkout-button'
					onBookNowClick={onBookNowClick}
					bookButtonLockStatus={bookButtonLockStatus}
					bookButtonText={bookButtonText}
					showLock={!isOnSelectPage}
					paymentMethod={paymentMethod}
					flowType={flowType}
					deactivated={isDeactivated() || !hasValidSelections()}
					clickToActionLoadingState={clickToActionLoadingState}
					validateBookingRequest={validateBookingRequest}
					getBookingRequest={getBookingRequest}
					paypalOnClick={paypalOnClick}
					onPaymentCapture={onPaymentCapture}
				/>
				<Conditional if={showTermsSection && !isOnSelectPage}>
					<TermsSection
						productTags={productTags}
						headoutCreditsTermsLink={
							CREDITS_TERMS_AND_CONDITIONS_LINK
						}
						decoratedLink
						host={host}
					/>
				</Conditional>
			</ColumnLayoutWithGap>
		</Layout>
	);
};
