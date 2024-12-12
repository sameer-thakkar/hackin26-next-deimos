import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Text from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LinkCTA from 'Components/common/linkCTA';

import { isWhitelabel as isWhitelabelledHost } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig } from 'Utils/stateUtils';

import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledTermsSection = styled.div<{
	$decoratedLink?: boolean;
	$isWhitelabel?: boolean;
}>`
	& > p {
		line-height: 20px;
		color: ${({ $decoratedLink }) => $decoratedLink && colors.GREY['66']};
	}

	@media (max-width: 768px) {
		margin-bottom: ${({ $isWhitelabel }) =>
			$isWhitelabel ? '1.75rem' : '3rem'};
	}
`;

const LinkWrapper = styled.span`
	display: inline-flex;
`;

type TermsSectionProps = {
	termsOfUsageLink?: string;
	privacyPolicyLink?: string;
	cancellationPolicyLink?: string;
	productTags?: any[];
	headoutCreditsTermsLink?: string;
	decoratedLink?: boolean;
	host: string | undefined;
};

const TermsSection = ({
	termsOfUsageLink,
	privacyPolicyLink,
	cancellationPolicyLink,
	decoratedLink = false,
	host,
}: TermsSectionProps) => {
	const isWhitelabel =
		isWhitelabelledHost({ host }) || (host ?? '').startsWith('book.');
	const microbrandUrl =
		isWhitelabel && host
			? `https://${host.replace('book.', 'www.')}`
			: undefined;

	return (
		<StyledTermsSection
			$isWhitelabel={isWhitelabel}
			$decoratedLink={decoratedLink}
		>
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
					strings.TERMS_AND_CONDITION,
					<LinkWrapper>
						<LinkCTA
							as='anchor'
							prefetch={false}
							href={
								isWhitelabel
									? microbrandUrl
										? `${microbrandUrl}/terms/`
										: 'www.headout.com'
									: '' + termsOfUsageLink
							}
							target='_blank'
							text={strings.PMPCMN_TERMS_2}
							{...(decoratedLink
								? {}
								: { linkType: 'oceanblue' })}
							size='small'
						/>
					</LinkWrapper>,
					<LinkWrapper>
						<LinkCTA
							as='anchor'
							prefetch={false}
							href={
								isWhitelabel
									? microbrandUrl
										? `${microbrandUrl}/cancellation-policy/`
										: 'www.headout.com'
									: '' + cancellationPolicyLink
							}
							target='_blank'
							text={strings.CANCELLATION_POLICY_HEADING.toLocaleLowerCase()}
							{...(decoratedLink
								? {}
								: { linkType: 'oceanblue' })}
							size='small'
						/>
					</LinkWrapper>,
					<LinkWrapper>
						<LinkCTA
							as='anchor'
							href={
								isWhitelabel
									? microbrandUrl
										? `${microbrandUrl}/privacy-policy/`
										: 'www.headout.com'
									: '' + privacyPolicyLink
							}
							target='_blank'
							text={strings.PMPCMN_TERMS_4}
							{...(decoratedLink
								? {}
								: { linkType: 'oceanblue' })}
							size='small'
						/>
					</LinkWrapper>,
				)}
			</Text>
		</StyledTermsSection>
	);
};

const mapStateToProps = (state: any) => ({
	termsOfUsageLink: getDomainConfig(state)?.termsOfUsage?.link,
	privacyPolicyLink: getDomainConfig(state)?.privacyPolicy?.link,
	cancellationPolicyLink: getDomainConfig(state)?.cancellationPolicy?.link,
});

export default connect(mapStateToProps, null)(TermsSection);
