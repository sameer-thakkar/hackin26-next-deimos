import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import { TextBlock as Text } from '@headout/aer';
import { getDomainConfig } from 'Utils/stateUtils';
import { connect } from 'react-redux';
import Conditional from './conditional';
import { showCreditsTermsAndCondition } from 'Utils/checkoutScreenUtils';
import PlatformUtils from 'Utils/platformUtils';

const TermsSection = ({
	termsOfUsageLink,
	privacyPolicyLink,
	productTags,
	isGiftCreditProduct,
	headoutCreditsTermsLink,
	bookButtonText,
}) => (
	<Text size={PlatformUtils.isDesktop() ? '1.5' : '1.6'} tailwind='mt-3'>
		{strings.formatString(
			strings.PMPCMN_TERMS_1,
			bookButtonText || strings.CPCB_CONFIRM_N_PAY,
		)}
		<Conditional if={!showCreditsTermsAndCondition(productTags)}>
			<Link
				prefetch={false}
				size={PlatformUtils.isDesktop() ? '1.5' : '1.6'}
				href={headoutCreditsTermsLink}
				target='_blank'
			>
				<a
					className={
						PlatformUtils.isDesktop()
							? 'text-1.5 underline'
							: 'underline'
					}
				>
					{isGiftCreditProduct
						? strings.GIFT_CREDIT_SECTION.GIFT_CREDIT_TERMS
						: strings.SELF_CREDIT_SECTION.SELF_CREDIT_TERMS}
				</a>
			</Link>{' '}
		</Conditional>
		<Link
			prefetch={false}
			size={PlatformUtils.isDesktop() ? '1.5' : '1.6'}
			href={termsOfUsageLink}
			target='_blank'
		>
			<a
				className={
					PlatformUtils.isDesktop()
						? 'text-1.5 underline'
						: 'underline'
				}
			>
				{strings.PMPCMN_TERMS_2}
			</a>
		</Link>{' '}
		{strings.PMPCMN_TERMS_3}{' '}
		<Link
			size={PlatformUtils.isDesktop() ? '1.5' : '1.6'}
			href={privacyPolicyLink}
			target='_blank'
		>
			<a
				className={
					PlatformUtils.isDesktop()
						? 'text-1.5 underline'
						: 'underline'
				}
			>
				{strings.PMPCMN_TERMS_4}
			</a>
		</Link>
	</Text>
);

TermsSection.propTypes = {
	termsOfUsageLink: PropTypes.string.isRequired,
	privacyPolicyLink: PropTypes.string.isRequired,
	productTags: PropTypes.array,
	isGiftCreditProduct: PropTypes.bool,
	isSelfCreditProduct: PropTypes.bool,
	headoutCreditsTermsLink: PropTypes.string,
	bookButtonText: PropTypes.string,
};

const mapStateToProps = state => ({
	termsOfUsageLink: getDomainConfig(state, ['termsOfUsage', 'link']),
	privacyPolicyLink: getDomainConfig(state, ['privacyPolicy', 'link']),
});

export default connect(mapStateToProps, null)(TermsSection);
