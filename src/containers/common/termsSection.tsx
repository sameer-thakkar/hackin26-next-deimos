import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import styled from 'styled-components';

import Text from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig } from 'Utils/stateUtils';

import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledTermsSection = styled.div<{ decoratedLink?: boolean }>`
	&& a {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${({ decoratedLink }) =>
			decoratedLink ? colors.GREY['66'] : colors.BEACH1};
		text-decoration: underline;
	}

	& > p {
		line-height: ${({ decoratedLink }) => decoratedLink && '20px'};
		color: ${({ decoratedLink }) => decoratedLink && colors.GREY['66']};
	}

	@media (max-width: 768px) {
		margin-bottom: 2.8rem;

		&& a {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			color: ${({ decoratedLink }) =>
				decoratedLink ? colors.GREY['66'] : colors.BEACH1};
			text-decoration: underline;
		}
	}
`;

type TermsSectionProps = {
	termsOfUsageLink?: string;
	privacyPolicyLink?: string;
	productTags?: any[];
	headoutCreditsTermsLink?: string;
	bookButtonText?: string;
	decoratedLink?: boolean;
};

const TermsSection = ({
	termsOfUsageLink,
	privacyPolicyLink,
	bookButtonText,
	decoratedLink = false,
}: TermsSectionProps) => (
	<StyledTermsSection decoratedLink={decoratedLink}>
		<Text
			typeSetLabel={
				PlatformUtils.isDesktop()
					? TYPE_LABELS.UI_LABEL_SMALL
					: TYPE_LABELS.PARAGRAPH_SMALL
			}
			className='block'
			color={colors.GREY['44']}
			data-qa-marker={QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.TERMS}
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
