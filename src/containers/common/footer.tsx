import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { useRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel, tokens } from '@headout/aer';

import Logo from 'Containers/common/logo';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SocialMedia from 'Components/common/socialMedia';

import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { getDecodedUrlSlugs } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCurrentCityCode,
	getCurrentLanguageCode,
	getCurrentPage,
	getDiscoverableCityCodes,
	getDomainConfig,
	getDomainLogoConfig,
	getHost,
	getUserLandingUrl,
} from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getSourceFromUrl,
} from 'Utils/urlUtils';

import {
	AFFILIATES_PORTAL_LINK,
	BLOG_LINK,
	COMPANY_BLOG_LINK,
	HUB_LINK,
	INFLUENCER_PROGRAM_LINK,
	JOIN_HEADOUT_LINK,
	TOP_PERFORMING_CITIES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

const breakpoint = 700;

const FooterHeading = styled.div`
	margin-bottom: 1.6em;

	&& > span {
		${() => getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
		color: ${tokens.colors.GRAY.G2};
	}
`;

const FooterColumn = styled.div`
	&& > a {
		${() => getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
		color: ${tokens.colors.GRAY.G3};
		margin-bottom: 1.2rem;
		display: block;

		&:hover {
			color: ${tokens.colors.BRAND_COLORS.PURPS};
		}
	}

	@media (max-width: ${breakpoint}px) {
		margin-bottom: 4rem;
	}
`;

const FooterBottom = styled.div`
	@media (min-width: 700px) {
		width: 100%;
		grid-row: 2;
		border-top: 1px solid ${tokens.colors.GRAY.G6};
		grid-column: 1 / span all;
		padding: 1.6em 0;
		display: flex;
		justify-content: space-between;
		margin-top: 6.4em;

		.social-media-links {
			svg {
				margin-right: 0;
				margin-left: 1.6em;
			}
		}
	}

	@media (max-width: ${breakpoint}px) {
		grid-area: bottom;
		display: flex;
		flex-direction: column-reverse;
		padding: 3rem 0 1rem;
	}
`;

const FooterBottomLinks = styled.div`
	&& > a,
	&& > div {
		${() => getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${tokens.colors.GRAY.G2};
	}

	&& > a {
		&:hover {
			color: ${tokens.colors.BRAND_COLORS.PURPS};
		}
	}

	@media (min-width: ${breakpoint}px) {
		display: grid;
		grid-auto-flow: column;
		column-gap: 1.6em;
	}

	@media (max-width: ${breakpoint}px) {
		margin-top: 2em;
		display: flex;
		flex-wrap: wrap;

		a,
		div {
			margin-right: 1em;
			margin-bottom: 1em;
		}
	}
`;

const Branding = styled.div`
	.logo-wrapper {
		display: flex;
		justify-content: center;
		flex-direction: column;

		@media (min-width: ${breakpoint}px) {
			margin-right: 4em;
		}

		@media (max-width: ${breakpoint}px) {
			grid-area: logo;
			margin-bottom: 4rem;
		}

		.main-logo-wrapper {
			height: 1.6em;

			img:not(.whitelabel-logo) {
				height: 100%;
			}
		}
	}

	// desktop
	@media (min-width: ${breakpoint}px) {
		max-width: 36em;
	}

	// mobile
	@media (max-width: ${breakpoint}px) {
		display: contents;

		.headout-description {
			display: none;
		}

		.made-with-love {
			grid-area: love;
			padding-top: 3rem;
			border-top: 1px solid ${tokens.colors.GRAY.G6};
		}
	}
`;

const BrandingPara = styled.div`
	padding-top: 1.6em;

	&& > span {
		${() => getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
		color: ${tokens.colors.GRAY.G3};
	}
`;

const AddressContainer = styled.div`
	margin-top: 4.8em;

	@media (max-width: ${breakpoint}px) {
		grid-area: address;
	}
`;

const AddressBlock = styled.div`
	${() => getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
	color: ${tokens.colors.GRAY.G3};
	margin-bottom: 0.8em;
`;

const FooterWrapper = styled.div`
	border-top: 1px solid ${tokens.colors.GRAY.G6};
`;

const FooterBody = styled.div`
	a {
		text-decoration: none;
		color: ${tokens.colors.GRAY.G3};
		transition: color 0.2s ease;

		&:hover {
			color: ${tokens.colors.BRAND_COLORS.PURPS};
		}
	}

	display: grid;
	margin: auto;

	// desktop
	@media (min-width: ${breakpoint}px) {
		width: 120em;
		padding: 1em;
		padding-top: 6.4em;
		grid-template-columns: 2fr 1fr 1fr 1fr;
		justify-items: flex-start;
		column-gap: 4em;
	}

	// mobile
	@media (max-width: ${breakpoint}px) {
		grid-template-areas: 'logo logo' 'cities about' 'partner partner' 'love love' 'address address' 'bottom bottom';
		padding: 4rem 1.75em 10rem 3rem;

		.footer-cities {
			grid-area: cities;
		}

		.footer-about {
			grid-area: about;
		}

		.footer-partner {
			grid-area: partner;
		}
	}
`;

type FooterElementsProps = {
	city?: any;
	host?: string;
	currentPage?: string;
	landingUrl?: string;
	currentCityCode?: string;
	languageCode?: string;
	logo?: any;
	showFooter?: boolean;
	showCitiesList?: boolean;
};

const FooterElements = (props: FooterElementsProps) => {
	const {
		landingUrl,
		city: { citiesMap },
		host,
		languageCode,
		showCitiesList,
	} = props;
	const { query, pathname, asPath } = useRouter();
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const isBookingFlow = doesCurrentRouteIncludeString('/book/', location);
	const isEnglish = languageCode === 'en';

	const getShowMoreText = () => {
		const citiesCount = (props as any).cityCodes.length - 7;
		return strings.formatString(strings.PLUS_MORE, citiesCount);
	};

	const shouldHideFooter = () => {
		const { host, showFooter } = props;
		const isMobile = !PlatformUtils.isDesktop();
		const isMobileProfilePage =
			isMobile && doesCurrentRouteIncludeString('profile', location);
		const isMobileBookingPage = isMobile && isBookingFlow;
		const isTourSelectionPage =
			doesCurrentRouteIncludeString('svg-tours', location) ||
			doesCurrentRouteIncludeString('seatmap-tours', location);
		const isMobileSearchPage =
			!PlatformUtils.isDesktop() &&
			doesCurrentRouteIncludeString('/search/', location);
		const isInWebviewMode =
			getSourceFromUrl(location) === 'ios_app' ||
			getSourceFromUrl(location) === 'android_app' ||
			getSourceFromUrl(location) === 'app';

		const isSupplyPartnerPage = doesCurrentRouteIncludeString(
			'supply-partner',
			location,
		);
		const isBiLinkGeneratorPage = doesCurrentRouteIncludeString(
			'bilink-generator',
			location,
		);
		return (
			!showFooter ||
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			host.startsWith('book.') ||
			isMobileBookingPage ||
			isMobileProfilePage ||
			isTourSelectionPage ||
			isInWebviewMode ||
			isSupplyPartnerPage ||
			isBiLinkGeneratorPage ||
			isMobileSearchPage
		);
	};

	if (shouldHideFooter()) return null;

	return (
		<FooterWrapper>
			<FooterBody>
				<Branding>
					{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; whitewash: false; }' is ... Remove this comment to see the full error message */}
					<Logo
						clickUrl={
							getWhitelistedCategoryUrl({ host }) ||
							landingUrl ||
							'/'
						}
						whitewash={false}
					/>
					<BrandingPara className='headout-description'>
						<span>{strings.FT_HEADOUT_EXPERIENCE}</span>
					</BrandingPara>
					<BrandingPara className='made-with-love'>
						<LSpan>{strings.FT_MADE_WITH_LOVE_IN_HEADOUT}</LSpan>
					</BrandingPara>

					<AddressContainer>
						<AddressBlock>
							Headout Inc.
							<br />
							82 Nassau St #60351 New York, NY 10038
						</AddressBlock>
					</AddressContainer>
				</Branding>

				<Conditional if={showCitiesList}>
					<FooterColumn className='footer-cities'>
						<FooterHeading>
							<LSpan>
								{strings.STICKY_FOOTER.HEADING.CITIES}
							</LSpan>
						</FooterHeading>
						{TOP_PERFORMING_CITIES.map((item, index) => {
							const currentLang = languageCode
								? languageCode
										?.toUpperCase()
										?.replace(/-/g, '_')
								: 'EN';
							const url = getDecodedUrlSlugs(
								citiesMap?.[item]?.urlSlugs,
							)?.[currentLang];

							const pagesHref = `/[lang]/cities/[city]?city=${citiesMap?.[
								item
							]?.cityCode.toLowerCase()}&lang=${currentLang.toLowerCase()}`;

							return (
								<Link href={pagesHref} as={url} key={index}>
									{/* @ts-expect-error TS(2322): Type '"_blank" | null' is not assignable to type '... Remove this comment to see the full error message */}
									<a target={isBookingFlow ? '_blank' : null}>
										{citiesMap?.[item]?.displayName}
									</a>
								</Link>
							);
						})}
						<Link
							as={`${
								!isEnglish ? `/${languageCode}` : ''
							}/cities`}
							href={`${!isEnglish ? `/[lang]` : ''}/cities`}
						>
							{/* @ts-expect-error TS(2322): Type '"_blank" | null' is not assignable to type '... Remove this comment to see the full error message */}
							<a target={isBookingFlow ? '_blank' : null}>
								{getShowMoreText()}
							</a>
						</Link>
					</FooterColumn>
				</Conditional>
				<FooterColumn className='footer-about'>
					<FooterHeading>
						<LSpan>{strings.CMN_HEADOUT}</LSpan>
					</FooterHeading>
					<Link prefetch={false} as={'/about-us'} href={'/about-us'}>
						<a rel='noreferrer noopener' target='_blank'>
							{strings.FT_ABOUT_US}
						</a>
					</Link>
					<Link
						as={`${languageCode ? `/${languageCode}` : ''}/help`}
						href={`${languageCode ? `/[lang]` : ''}/help`}
					>
						<a rel='noreferrer noopener' target='_blank'>
							{strings.HELP}
						</a>
					</Link>
					<Link prefetch={false} href={'/careers'} as={'/careers'}>
						<a target='_blank'>{strings.FT_CAREERS}</a>
					</Link>
					<Link href={BLOG_LINK} prefetch={false}>
						<a rel='noreferrer noopener' target='_blank'>
							{strings.FT_BLOG}
						</a>
					</Link>
					<Link href={COMPANY_BLOG_LINK} prefetch={false}>
						<a rel='noreferrer noopener' target='_blank'>
							{strings.FT_COMPANY_BLOG}
						</a>
					</Link>
					<Link href={INFLUENCER_PROGRAM_LINK} prefetch={false}>
						<a rel='noreferrer noopener' target='_blank'>
							{strings.CREATOR_PARTNERSHIPS}
						</a>
					</Link>
				</FooterColumn>
				<FooterColumn className='footer-partner'>
					<FooterHeading>
						<LSpan>{strings.CMN_PARTNERS}</LSpan>
					</FooterHeading>
					<Link href={JOIN_HEADOUT_LINK} prefetch={false}>
						<a rel='noreferrer noopener' target='_blank'>
							{strings.FT_JOIN_HEADOUT}
						</a>
					</Link>
					<Link href={HUB_LINK} prefetch={false}>
						<a rel='noreferrer noopener' target='_blank'>
							{strings.FT_HUB}
						</a>
					</Link>
					<Link href={AFFILIATES_PORTAL_LINK} prefetch={false}>
						<a rel='noreferrer noopener' target='_blank'>
							{strings.FT_AFFILIATES_PORTAL}
						</a>
					</Link>
					<Link
						as={`${
							!isEnglish ? `/${languageCode}` : ''
						}/student-and-graduate-discount/`}
						href={`${
							!isEnglish ? `/[lang]` : ''
						}/student-and-graduate-discount/`}
						prefetch={false}
					>
						<a rel='noreferrer noopener' target='_blank'>
							{strings.FT_STUDENT_GRADUATE_DISCOUNT}
						</a>
					</Link>
				</FooterColumn>
				<FooterBottom>
					<FooterBottomLinks>
						<div>© Headout Inc</div>
						<Link href={'/privacy-policy'} as={'/privacy-policy'}>
							<a rel='noreferrer noopener' target='_blank'>
								{strings.FT_PRIVACY_POLICY}
							</a>
						</Link>
						<Link
							prefetch={false}
							href={'/terms-of-use'}
							as={'/terms-of-use'}
						>
							<a rel='noreferrer noopener' target='_blank'>
								{strings.FT_TERMS_USE}
							</a>
						</Link>
					</FooterBottomLinks>
					<SocialMedia />
				</FooterBottom>
			</FooterBody>
		</FooterWrapper>
	);
};

const mapStateToProps = (state: any) => ({
	city: state?.city,
	host: getHost(state),
	landingUrl: getUserLandingUrl(state),
	cityCodes: getDiscoverableCityCodes(state),
	currentPage: getCurrentPage(state),
	currentCityCode: getCurrentCityCode(state),
	languageCode: getCurrentLanguageCode(state),
	logo: getDomainLogoConfig(state),
	showCitiesList: getDomainConfig(state)?.['showCitiesList'],
	showFooter: getDomainConfig(state)?.['showFooter'],
});

const Footer = connect(mapStateToProps, null)(FooterElements);

export default Footer;
