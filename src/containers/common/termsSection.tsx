import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LinkCTA from 'Components/common/linkCTA';

import { useAppSelector } from 'Hooks/useAppSelector';
import { isWhitelabel as isWhitelabelledHost } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode, getDomainConfig } from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { QA_MARKERS } from 'Constants/qaMarkers';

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

/** `formatString` only accepts strings; terms copy embeds links at `{0}`–`{2}`. */
const interleaveTermsLinks = (
	template: string,
	links: [React.ReactNode, React.ReactNode, React.ReactNode],
) => {
	const parts = template.split(/(\{[012]\})/);
	return parts.map((part, i) => {
		if (part === '{0}') {
			return <React.Fragment key={`t0-${i}`}>{links[0]}</React.Fragment>;
		}
		if (part === '{1}') {
			return <React.Fragment key={`t1-${i}`}>{links[1]}</React.Fragment>;
		}
		if (part === '{2}') {
			return <React.Fragment key={`t2-${i}`}>{links[2]}</React.Fragment>;
		}
		return part;
	});
};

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
	const intl = useIntlAdapter();
	const isWhitelabel =
		isWhitelabelledHost({ host }) || (host ?? '').startsWith('book.');
	const microbrandUrl =
		isWhitelabel && host
			? `https://${host.replace('book.', 'www.')}`
			: undefined;
	const isDesktop = PlatformUtils.isDesktop();

	const language = useAppSelector(state => getCurrentLanguageCode(state));

	return (
		<StyledTermsSection $isWhitelabel={isWhitelabel}>
			<div
				className={typographyStyles({ isDesktop })}
				data-qa-marker={QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.TERMS}
			>
				{interleaveTermsLinks(intl.t('TERMS_AND_CONDITION'), [
					<LinkWrapper key='terms'>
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
							text={intl.t('PMPCMN_TERMS_2')}
							size='small'
						/>
					</LinkWrapper>,

					<LinkWrapper key='privacy'>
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
							text={intl.t('PMPCMN_TERMS_4')}
							size='small'
						/>
					</LinkWrapper>,
					<LinkWrapper key='cancellation'>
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
											intl.t(
												'CANCELLATION_POLICY_HEADING',
											),
									  )
									: intl.t('CANCELLATION_POLICY_HEADING')
							}
							size='small'
						/>
					</LinkWrapper>,
				])}
			</div>
		</StyledTermsSection>
	);
};

const mapStateToProps = (state: any) => ({
	termsOfUsageLink: getDomainConfig(state)?.termsOfUsage?.link,
	privacyPolicyLink: getDomainConfig(state)?.privacyPolicy?.link,
	cancellationPolicyLink: getDomainConfig(state)?.cancellationPolicy?.link,
});

const ConnectedTermsSection = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	return <TermsSection {...ownProps} {...stateProps} />;
};

export default ConnectedTermsSection;
