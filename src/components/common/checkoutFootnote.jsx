import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { strings } from 'Constants/strings';
import Conditional from './conditional';
import Checkbox from './checkbox';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import TermsSection from './termsSection';
import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig } from 'Utils/stateUtils';
import { connect } from 'react-redux';
import { showSubscriptionSectionOnBookingSummary } from 'Utils/checkoutScreenUtils';
import { CREDITS_TERMS_AND_CONDITIONS_LINK } from 'Constants/constants';
import { ContainerItem } from '@headout/aer';
import colors from 'Static/typography/colors';

const Separator = styled.hr`
	border-color: ${colors.GREY.E2};
`;

const CheckoutFootnote = ({
	host,
	checkboxState,
	onCheckboxToggle,
	showTermsSection,
	showUserSubscriptionCheckbox,
	domainLabel,
	productTags,
	isGiftCreditProduct,
	isSelfCreditProduct,
	bookButtonText,
	isBookingCard = false,
}) => (
	<>
		<Conditional
			if={
				PlatformUtils.isDesktop() &&
				(showUserSubscriptionCheckbox || showTermsSection)
			}
		>
			<Separator className={isBookingCard ? 'mt-2.5' : 'mt-4 mb-1'} />
		</Conditional>
		<Conditional
			if={
				showUserSubscriptionCheckbox &&
				showSubscriptionSectionOnBookingSummary(productTags)
			}
		>
			<Checkbox
				text={strings.formatString(
					strings.CHECKOUT_PAGE.SUBSCRIBE_CHECKBOX,
					capitalizeFirstLetter(domainLabel),
				)}
				checked={checkboxState}
				onToggle={onCheckboxToggle}
			/>
		</Conditional>
		<Conditional if={showTermsSection}>
			<ContainerItem tailwind='mt-1.5'>
				<TermsSection
					host={host}
					productTags={productTags}
					isGiftCreditProduct={isGiftCreditProduct}
					isSelfCreditProduct={isSelfCreditProduct}
					headoutCreditsTermsLink={CREDITS_TERMS_AND_CONDITIONS_LINK}
					bookButtonText={bookButtonText}
				/>
			</ContainerItem>
		</Conditional>
	</>
);

CheckoutFootnote.propTypes = {
	host: PropTypes.string.isRequired,
	checkboxState: PropTypes.bool.isRequired,
	onCheckboxToggle: PropTypes.func.isRequired,
	showTermsSection: PropTypes.bool.isRequired,
	showUserSubscriptionCheckbox: PropTypes.bool.isRequired,
	domainLabel: PropTypes.string,
	productTags: PropTypes.array,
	isGiftCreditProduct: PropTypes.bool,
	isSelfCreditProduct: PropTypes.bool,
	bookButtonText: PropTypes.string,
};

const mapStateToProps = state => ({
	showUserSubscriptionCheckbox: getDomainConfig(state, [
		'userSubscriptionBox',
		'show',
	]),
	showTermsSection: getDomainConfig(state, ['termsOfUsage', 'show']),
	domainLabel: getDomainConfig(state, ['domainLabel']),
});

export default connect(mapStateToProps, null)(CheckoutFootnote);
