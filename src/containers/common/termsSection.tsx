import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel, TextBlock as Text } from '@headout/aer';

import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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

type TermsSectionProps = {
	termsOfUsageLink?: string;
	privacyPolicyLink?: string;
	productTags?: any[];
	headoutCreditsTermsLink?: string;
	bookButtonText?: string;
};

const TermsSection = ({
	termsOfUsageLink,
	privacyPolicyLink,
	// @ts-expect-error TS(6133): 'productTags' is declared but its value is never r... Remove this comment to see the full error message
	productTags,
	// @ts-expect-error TS(6133): 'productTags' is declared but its value is never r... Remove this comment to see the full error message
	headoutCreditsTermsLink,
	bookButtonText,
}: TermsSectionProps) => (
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
			{/* @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message */}
			<Link prefetch={false} href={termsOfUsageLink} target='_blank'>
				<a>{strings.PMPCMN_TERMS_2}</a>
			</Link>{' '}
			{strings.PMPCMN_TERMS_3}{' '}
			{/* @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message */}
			<Link href={privacyPolicyLink} target='_blank'>
				<a>{strings.PMPCMN_TERMS_4}</a>
			</Link>
			{/* Only for DE */}
			{strings.PMPCMN_TERMS_5}
		</Text>
	</StyledTermsSection>
);

const mapStateToProps = (state: any) => ({
	termsOfUsageLink: getDomainConfig(state)?.termsOfUsage?.link,
	privacyPolicyLink: getDomainConfig(state)?.privacyPolicy?.link,
});

export default connect(mapStateToProps, null)(TermsSection);
