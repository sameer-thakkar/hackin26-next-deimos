import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import { getFontDetailsByLabel, TextBlock as Text } from '@headout/aer';
import { getDomainConfig } from 'Utils/stateUtils';
import { connect } from 'react-redux';
import Conditional from './conditional';
import { showCreditsTermsAndCondition } from 'Utils/checkoutScreenUtils';
import PlatformUtils from 'Utils/platformUtils';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const StyledTermsSection = styled.div`
	&& a {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.TEXT_BEACH};
	}

	@media (max-width: 768px) {
		margin-bottom: 2.8rem;

		&& a {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			color: ${colors.TEXT_BEACH};
		}
	}
`;

const TermsSection = ({
	termsOfUsageLink,
	privacyPolicyLink,
	productTags,
	isGiftCreditProduct,
	headoutCreditsTermsLink,
	bookButtonText,
}) => (
	<StyledTermsSection>
		<Text
			typeSetLabel={
				PlatformUtils.isDesktop()
					? TYPE_LABELS.UI_LABEL_SMALL
					: TYPE_LABELS.PARAGRAPH_SMALL
			}
			className='block'
			color={colors.GREY['44']}
		>
			{strings.formatString(
				strings.PMPCMN_TERMS_1,
				bookButtonText || strings.CPCB_CONFIRM_N_PAY,
			)}
			<Conditional if={!showCreditsTermsAndCondition(productTags)}>
				<Link
					prefetch={false}
					href={headoutCreditsTermsLink}
					target='_blank'
				>
					<a>
						{isGiftCreditProduct
							? strings.GIFT_CREDIT_SECTION.GIFT_CREDIT_TERMS
							: strings.SELF_CREDIT_SECTION.SELF_CREDIT_TERMS}
					</a>
				</Link>{' '}
			</Conditional>
			<Link prefetch={false} href={termsOfUsageLink} target='_blank'>
				<a>{strings.PMPCMN_TERMS_2}</a>
			</Link>{' '}
			{strings.PMPCMN_TERMS_3}{' '}
			<Link href={privacyPolicyLink} target='_blank'>
				<a>{strings.PMPCMN_TERMS_4}</a>
			</Link>
			{/* Only for DE */}
			{strings.PMPCMN_TERMS_5}
		</Text>
	</StyledTermsSection>
);

TermsSection.propTypes = {
	termsOfUsageLink: PropTypes.string,
	privacyPolicyLink: PropTypes.string,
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
