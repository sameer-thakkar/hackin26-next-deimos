import React from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components';

import TermsSection from 'Containers/common/termsSection';

import Checkbox from 'Components/common/checkbox';
import Conditional from 'Components/common/conditional';

import { trackEvent } from 'Utils/analytics';
import { isWhatsAppUser } from 'Utils/gen';
import { getDomainConfig, getUserGeoLocation } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { CREDITS_TERMS_AND_CONDITIONS_LINK } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const Separator = styled.div<{ $isBookingCard?: boolean }>`
	border-top: 1px solid ${colors.GREY.E2};
	margin-top: ${({ $isBookingCard }) => ($isBookingCard ? '2rem' : '3.2rem')};
`;

const ContainerItem = styled.div`
	display: flex;
	margin-top: 2rem;
`;

const SubscriptionInfo = styled.div`
	max-width: ${props => ((props as any).isBookingCard ? '100%' : '65rem')};
	font-size: 1.3rem;
	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};
	line-height: 2rem;
`;

type CheckoutFootnoteProps = {
	host?: string;
	checkboxState?: boolean;
	onCheckboxToggle?: (...args: any[]) => any;
	productTags?: any[];
	bookButtonText?: string;
	isBookingCard?: any;
	isDesktop?: boolean;
};

const CheckoutFootnote = ({
	host,
	checkboxState,
	onCheckboxToggle,
	productTags,
	bookButtonText,
	isBookingCard = false,
	isDesktop,
}: CheckoutFootnoteProps) => {
	const domainConfig = useSelector(getDomainConfig);
	const userCountryCode = useSelector(getUserGeoLocation)?.userCountryCode;
	const showUserSubscriptionCheckbox =
		domainConfig?.userSubscriptionBox?.show;
	const showTermsSection = domainConfig?.termsOfUsage?.show;

	const onCheckboxToggleHander = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.OFFER_OPT_OUT,
			Toggle: !checkboxState,
			Position: ANALYTICS_EVENTS.OFFER_OPT_OUT_POSITION.CHECKOUT_FORM,
		});

		onCheckboxToggle?.();
	};

	return (
		<>
			<Conditional if={showUserSubscriptionCheckbox || showTermsSection}>
				<Separator $isBookingCard={isBookingCard} />
			</Conditional>

			<Conditional
				if={
					!(isBookingCard && isDesktop) &&
					showUserSubscriptionCheckbox
				}
			>
				<ContainerItem>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<SubscriptionInfo isBookingCard={isBookingCard}>
						{strings.CHECKOUT_PAGE.SUBSCRIPTION_TEXT}
					</SubscriptionInfo>
				</ContainerItem>

				<Checkbox
					text={
						isWhatsAppUser(userCountryCode)
							? strings.CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT.WHATSAPP
							: strings.CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT.DEFAULT
					}
					checked={checkboxState}
					onToggle={onCheckboxToggleHander}
				/>
				<Separator />
			</Conditional>

			<Conditional if={showTermsSection}>
				<ContainerItem>
					<TermsSection
						// @ts-expect-error TS(2322): Type '{ host: string | undefined; productTags: any... Remove this comment to see the full error message
						host={host}
						productTags={productTags}
						headoutCreditsTermsLink={
							CREDITS_TERMS_AND_CONDITIONS_LINK
						}
						bookButtonText={bookButtonText}
					/>
				</ContainerItem>
			</Conditional>
		</>
	);
};

export default CheckoutFootnote;
