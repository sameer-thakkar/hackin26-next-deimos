import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { ContainerItem } from '@headout/aer';

import TermsSection from 'Containers/common/termsSection';

import Checkbox from 'Components/common/checkbox';
import Conditional from 'Components/common/conditional';

import { isWhatsAppUser } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig, getUserGeoLocation } from 'Utils/stateUtils';

import { CREDITS_TERMS_AND_CONDITIONS_LINK } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const Separator = styled.hr`
	border-color: ${colors.GREY.E2};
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
	showTermsSection?: boolean;
	showUserSubscriptionCheckbox?: boolean;
	productTags?: any[];
	bookButtonText?: string;
	isBookingCard?: any;
	userCountryCode?: any;
};

const CheckoutFootnote = ({
	host,
	checkboxState,
	onCheckboxToggle,
	showTermsSection,
	showUserSubscriptionCheckbox,
	productTags,
	bookButtonText,
	isBookingCard = false,
	userCountryCode,
}: CheckoutFootnoteProps) => (
	<>
		<Conditional if={showUserSubscriptionCheckbox || showTermsSection}>
			<Separator className={isBookingCard ? 'mt-2.5' : 'mt-4'} />
		</Conditional>

		<Conditional
			if={
				!(isBookingCard && PlatformUtils.isDesktop()) &&
				showUserSubscriptionCheckbox
			}
		>
			<ContainerItem tailwind='mt-2'>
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
				onToggle={onCheckboxToggle}
			/>
			<Separator className='mt-2' />
		</Conditional>

		<Conditional if={showTermsSection}>
			<ContainerItem tailwind='mt-2'>
				<TermsSection
					// @ts-expect-error TS(2322): Type '{ host: string | undefined; productTags: any... Remove this comment to see the full error message
					host={host}
					productTags={productTags}
					headoutCreditsTermsLink={CREDITS_TERMS_AND_CONDITIONS_LINK}
					bookButtonText={bookButtonText}
				/>
			</ContainerItem>
		</Conditional>
	</>
);

const mapStateToProps = (state: any) => ({
	showUserSubscriptionCheckbox:
		getDomainConfig(state)?.userSubscriptionBox?.show,
	showTermsSection: getDomainConfig(state)?.termsOfUsage?.show,
	domainLabel: getDomainConfig(state)?.domainLabel,
	userCountryCode: getUserGeoLocation(state)?.userCountryCode,
});

export default connect(mapStateToProps, null)(CheckoutFootnote);
