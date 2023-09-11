import { useState } from 'react';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import TermsSection from 'Containers/common/termsSection';

import Checkbox from 'Components/common/checkbox';
import Conditional from 'Components/common/conditional';
import { LivePriceStripContainer } from 'Components/common/iconTextStrip';
import LivePriceDisclaimer from 'Components/common/livePriceDisclaimer';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import RenderOneOf from 'Components/common/renderOneOf';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';

import { trackEvent } from 'Utils/analytics';
import { isWhatsAppUser } from 'Utils/gen';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import {
	CREDITS_TERMS_AND_CONDITIONS_LINK,
	PAGE_TYPE,
} from 'Constants/constants';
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
	gap: 1.6rem;
`;

const UserSubscriptionLayout = styled(ColumnLayoutWithGap)`
	gap: 1.2rem;

	& div:last-child {
		margin-top: 0;
	}

	& .checkbox {
		${getRemValuesForStyling({
			width: 16,
			height: 16,
			padding: 2,
			'margin-right': 8,
		})}
		border: 1px solid ${colors.GREY.E2};
		background-color: ${colors.WHITE};
	}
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
	margin-top: 1.6rem;
	margin-bottom: 1.6rem;
	border-bottom: 1px solid ${colors.GREY_DS.G6};

	${({ $isLivePricingDisclaimerVisible }) =>
		$isLivePricingDisclaimerVisible &&
		'margin-top: 1.2rem; margin-left: -1.6rem; margin-right: -1.6rem;'}

	${LivePriceStripContainer} {
		background: linear-gradient(
			90deg,
			${colors.GREY.F8} 0%,
			rgba(248, 248, 248, 0) 100%
		);

		& > div {
			line-height: 2rem;
			color: ${colors.GREY['66']};
		}
	}
`;

const Separator = styled.div<{ $removeBorder?: boolean }>`
	${({ $removeBorder }) =>
		getRemValuesForStyling({
			'margin-top': $removeBorder ? 0 : 16,
			'margin-bottom': $removeBorder ? 20 : 16,
		})}

	${({ $removeBorder }) =>
		!$removeBorder && `border-top: 1px solid ${colors.GREY_DS.G6}`}
`;

const Typography = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.GREY['66']};
`;

export const Summary = ({
	subscribed,
	onCheckboxToggle,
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
}: {
	subscribed: boolean;
	onCheckboxToggle: () => void;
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
}) => {
	const { lang, bookingStatus, isDeactivated, hasValidSelections } =
		useSummaryCheckoutContext({
			isCombo,
			minNumberofPax,
		});

	const { priceAsString, billableCurrency, currency, breakup } =
		useBreakupContext();

	const { showUserSubscriptionCheckbox, showTermsSection, userCountryCode } =
		useTermsAndConditionContext();

	const [isLivePricingDisclaimerVisible, toggleLivePricingDisclaimer] =
		useState(false);

	const onCheckboxToggleHander = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.OFFER_OPT_OUT,
			Toggle: !subscribed,
			Position: ANALYTICS_EVENTS.OFFER_OPT_OUT_POSITION.ITINERARY_CARD,
		});

		onCheckboxToggle?.();
	};

	const isLivePricingEnabled = checkIsLivePricingEnabled(
		PAGE_TYPE.CHECKOUT,
		livePricingSupported,
	);

	return (
		<Layout $showBorder={!hasFeeDiscountSection}>
			<Conditional if={!hidePricingBlock}>
				<Spacing>
					<FlexLayout>
						<Text>{strings.CP_TOTAL_PAYABLE}</Text>
						<Text>{priceAsString}</Text>
					</FlexLayout>
					<Conditional if={billableCurrency?.code !== currency?.code}>
						<PriceBreakupItemTooltip
							tooltipHTML={
								<LP className='block'>
									{strings.formatString(
										strings.CP_BILLABLE.DESCRIPTION,
										<b>{currency?.code}</b>,
										<b>{billableCurrency?.code}</b>,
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
					<Separator $removeBorder={isOnSelectPage} />
				</RenderOneOf>
			</Conditional>
			<ColumnLayoutWithGap>
				<Conditional
					if={showUserSubscriptionCheckbox && !isOnSelectPage}
				>
					<UserSubscriptionLayout>
						<Typography>
							{strings.CHECKOUT_PAGE.SUBSCRIPTION_TEXT}
						</Typography>
						<button onClick={onCheckboxToggleHander}>
							<Checkbox checked={subscribed}>
								<Typography>
									{isWhatsAppUser(userCountryCode)
										? strings.CHECKOUT_PAGE
												.UNSUB_CHECKBOX_TEXT.WHATSAPP
										: strings.CHECKOUT_PAGE
												.UNSUB_CHECKBOX_TEXT.DEFAULT}
								</Typography>
							</Checkbox>
						</button>
					</UserSubscriptionLayout>
				</Conditional>
				<CheckoutBookButton
					lang={lang}
					bookingStatus={bookingStatus}
					className='product-checkout-button'
					onBookNowClick={onBookNowClick}
					bookButtonLockStatus={bookButtonLockStatus}
					bookButtonText={bookButtonText}
					showLock={!isOnSelectPage}
					paymentMethod={paymentMethod}
					flowType={flowType}
					deactivated={isDeactivated() || !hasValidSelections()}
				/>
				<Conditional if={showTermsSection && !isOnSelectPage}>
					<TermsSection
						productTags={productTags}
						headoutCreditsTermsLink={
							CREDITS_TERMS_AND_CONDITIONS_LINK
						}
						bookButtonText={bookButtonText}
						decoratedLink
					/>
				</Conditional>
			</ColumnLayoutWithGap>
		</Layout>
	);
};
