import React from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { v4 as uuidv4 } from 'uuid';

import { Checkbox } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import TermsSection from 'Containers/common/termsSection';

import Conditional from 'Components/common/conditional';

import { trackEvent } from 'Utils/analytics';
import { isWhatsAppUser } from 'Utils/gen';
import { getDomainConfig, getUserGeoLocation } from 'Utils/stateUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { CREDITS_TERMS_AND_CONDITIONS_LINK } from 'Constants/constants';
import { strings } from 'Constants/strings';

import fonts from 'Static/typography/fonts';

const ContainerItem = styled.div`
	display: flex;
`;

const SubscriptionInfo = styled.div`
	max-width: ${props =>
		(props as any).isBookingCard ? '100%' : '40.625rem'};
	font-size: 0.75rem;
	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};
	line-height: 1rem;
`;

const SubscriptionCheckboxContainer = styled.div`
	display: flex;
	flex-direction: column;
	${getRemValuesForStyling({
		'border-radius': 8,
		padding: 12,
	})};
	gap: 6px;
	background: #f9f9f9;
`;

const checkoutFootnoteContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '20px',
	marginTop: '20px',
});

const checkboxTextContentStyles = css({
	textStyle: 'Semantics/UI Label/Small (Heavy)',
	color: 'semantic.text.grey.2',
});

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

	const checkBoxId = uuidv4();

	return (
		<div className={checkoutFootnoteContainerStyles}>
			<Conditional
				if={
					!(isBookingCard && isDesktop) &&
					showUserSubscriptionCheckbox
				}
			>
				<SubscriptionCheckboxContainer>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<SubscriptionInfo isBookingCard={isBookingCard}>
						{strings.CHECKOUT_PAGE.SUBSCRIPTION_TEXT}
					</SubscriptionInfo>

					<Checkbox
						customLabel={
							<p className={checkboxTextContentStyles}>
								{isWhatsAppUser(userCountryCode)
									? strings.CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT
											.WHATSAPP
									: strings.CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT
											.DEFAULT}
							</p>
						}
						onCheckedChange={onCheckboxToggleHander}
						id={checkBoxId}
						size='small'
						variant='unstyled'
						hasCheckAnimation={false}
						defaultChecked={checkboxState ? 'yes' : 'no'}
						css={{
							'#checkbox-box': {
								height: '1.25rem',
								width: '1.25rem',
							},
						}}
					/>
				</SubscriptionCheckboxContainer>
			</Conditional>

			<Conditional if={showTermsSection}>
				<ContainerItem>
					<TermsSection
						host={host}
						productTags={productTags}
						headoutCreditsTermsLink={
							CREDITS_TERMS_AND_CONDITIONS_LINK
						}
					/>
				</ContainerItem>
			</Conditional>
		</div>
	);
};

export default CheckoutFootnote;
