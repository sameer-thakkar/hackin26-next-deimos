import React from 'react';
import PropTypes from 'prop-types';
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
}) => {
	const headoutCreditsTermsLink = CREDITS_TERMS_AND_CONDITIONS_LINK;
	return (
		<>
			<Conditional
				if={
					PlatformUtils.isDesktop() &&
					(showUserSubscriptionCheckbox || showTermsSection)
				}
			>
				<hr className='border-chalk mt-4' />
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
				<TermsSection
					host={host}
					productTags={productTags}
					isGiftCreditProduct={isGiftCreditProduct}
					isSelfCreditProduct={isSelfCreditProduct}
					headoutCreditsTermsLink={headoutCreditsTermsLink}
				/>
			</Conditional>
		</>
	);
};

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
