/* eslint-disable no-console */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import Checkbox from 'Components/common/checkbox';
import TermsSection from 'Containers/common/termsSection';
import { getDomainConfig, getUserGeoLocation } from 'Utils/stateUtils';
import { connect } from 'react-redux';
import { showSubscriptionSectionOnBookingSummary } from 'Utils/checkoutScreenUtils';
import { CREDITS_TERMS_AND_CONDITIONS_LINK } from 'Constants/constants';
import { ContainerItem } from '@headout/aer';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { isWhatsAppUser } from 'Utils/gen';

const Separator = styled.hr`
	border-color: ${colors.GREY.E2};
`;

const SubscriptionInfo = styled.div`
	max-width: ${props => (props.isBookingCard ? '100%' : '65rem')};
	font-size: 1.3rem;
	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};
	line-height: 2rem;
`;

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
}) => (
	<>
		<Conditional if={showUserSubscriptionCheckbox || showTermsSection}>
			<Separator className={isBookingCard ? 'mt-2.5' : 'mt-4'} />
		</Conditional>
		<Conditional
			if={
				showUserSubscriptionCheckbox &&
				showSubscriptionSectionOnBookingSummary(productTags)
			}
		>
			<ContainerItem tailwind='mt-2'>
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
					host={host}
					productTags={productTags}
					headoutCreditsTermsLink={CREDITS_TERMS_AND_CONDITIONS_LINK}
					bookButtonText={bookButtonText}
				/>
			</ContainerItem>
		</Conditional>
	</>
);

CheckoutFootnote.propTypes = {
	host: PropTypes.string,
	checkboxState: PropTypes.bool,
	onCheckboxToggle: PropTypes.func,
	showTermsSection: PropTypes.bool,
	showUserSubscriptionCheckbox: PropTypes.bool,
	productTags: PropTypes.array,
	isGiftCreditProduct: PropTypes.bool,
	isSelfCreditProduct: PropTypes.bool,
	bookButtonText: PropTypes.string,
};

const mapStateToProps = state => ({
	showUserSubscriptionCheckbox: getDomainConfig(state)?.userSubscriptionBox
		?.show,
	showTermsSection: getDomainConfig(state)?.termsOfUsage?.show,
	domainLabel: getDomainConfig(state)?.domainLabel,
	userCountryCode: getUserGeoLocation(state)?.userCountryCode,
});

export default connect(mapStateToProps, null)(CheckoutFootnote);
