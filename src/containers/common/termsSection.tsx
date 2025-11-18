import React from 'react';
import { connect, useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LinkCTA from 'Components/common/linkCTA';

import { isWhitelabel as isWhitelabelledHost } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode, getDomainConfig } from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

export const StyledTermsSection = styled.div<{
	$isWhitelabel?: boolean;
	$addBottomMargin?: boolean;
}>`
	& > p {
		line-height: 20px;
	}
	${({ $addBottomMargin }) => $addBottomMargin && 'margin-bottom: 0.25rem;'};

	@media (max-width: 768px) {
		margin-bottom: ${({ $isWhitelabel }) =>
			$isWhitelabel ? '1.75rem' : '3rem'};
	}
`;

const LinkWrapper = styled.span<{
	$decoratedLink?: boolean;
}>`
	display: inline-flex;
`;

const typographyStyles = ({ isDesktop }: { isDesktop?: boolean }) =>
	css({
		textStyle: 'ui.label.small',
		color: isDesktop ? 'rgba(102, 102, 102, 1)' : 'rgba(68, 68, 68, 1)',
		display: 'block',
	});

type TermsSectionProps = {
	termsOfUsageLink?: string;
	privacyPolicyLink?: string;
	cancellationPolicyLink?: string;
	productTags?: any[];
	headoutCreditsTermsLink?: string;
	host: string | undefined;
	addBottomMargin?: boolean;
};

const TermsSection = ({
	termsOfUsageLink,
	privacyPolicyLink,
	cancellationPolicyLink,
	host,
}: TermsSectionProps) => {
	const isWhitelabel =
		isWhitelabelledHost({ host }) || (host ?? '').startsWith('book.');
	const microbrandUrl =
		isWhitelabel && host
			? `https://${host.replace('book.', 'www.')}`
			: undefined;
	const isDesktop = PlatformUtils.isDesktop();

	const language = useSelector(state => getCurrentLanguageCode(state));

	return (
		<StyledTermsSection $isWhitelabel={isWhitelabel}>
			<div
				className={typographyStyles({ isDesktop })}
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
							size='small'
						/>
					</LinkWrapper>,

					<LinkWrapper>
						<Conditional if={language === 'it'}>
							<span className={typographyStyles({ isDesktop })}>
								l'
							</span>
						</Conditional>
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
							text={
								language === 'en'
									? capitalizeFirstLetter(
											strings.CANCELLATION_POLICY_HEADING,
									  )
									: strings.CANCELLATION_POLICY_HEADING
							}
							size='small'
						/>
					</LinkWrapper>,
					<LinkWrapper>
						<Conditional if={language === 'it'}>
							<span className={typographyStyles({ isDesktop })}>
								l'
							</span>
						</Conditional>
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
							size='small'
						/>
					</LinkWrapper>,
				)}
			</div>
		</StyledTermsSection>
	);
};

const mapStateToProps = (state: any) => ({
	termsOfUsageLink: getDomainConfig(state)?.termsOfUsage?.link,
	privacyPolicyLink: getDomainConfig(state)?.privacyPolicy?.link,
	cancellationPolicyLink: getDomainConfig(state)?.cancellationPolicy?.link,
});

export default connect(mapStateToProps, null)(TermsSection);
