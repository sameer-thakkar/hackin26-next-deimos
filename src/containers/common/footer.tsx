import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { CITY_SORT_TYPE } from 'Services/city/fetchCitiesByParams';
/* eslint-disable-next-line no-restricted-imports */
import styled, { createGlobalStyle } from 'styled-components';
import {
	getCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
	getFooterCitiesCount,
	getRankedCitiesByKey,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

// eslint-disable-next-line import/no-unresolved
import tokens from '@headout/aer/src/tokens/index';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Icon } from '@headout/eevee';
import Help from '@headout/onix/web/ui/stroke/Help';
import Mail from '@headout/onix/web/ui/stroke/Mail';
import Phone from '@headout/onix/web/ui/stroke/Phone';
import { css } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

import AcceptedMethods from 'Containers/common/acceptedPayments';
import Logo from 'Containers/common/logo';

import CallUs from 'Components/common/callUs';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LinkCTA from 'Components/common/linkCTA';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SocialMedia from 'Components/common/socialMedia';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	trackCallInitiated,
	trackChatInitiated,
	trackEmailInitiated,
	trackHelpInitiated,
} from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCurrentLanguageCode,
	getCurrentPage,
	getDomainConfig,
	getDomainLogoConfig,
	getHost,
	getUserLandingUrl,
} from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getScreenName,
	getSourceFromUrl,
} from 'Utils/urlUtils';
import { openZendeskChatWidget } from 'Utils/zenchatUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SUPPORT_EVENT_SOURCE } from 'Constants/analytics';
import {
	AFFILIATES_PORTAL_LINK,
	BLOG_LINK,
	DOWNLOAD_APP_QR,
	DOWNLOAD_APP_QR_DIM,
	HEADOUT_STUDIO_LINK,
	INFLUENCER_PROGRAM_LINK,
	JOIN_HEADOUT_LINK,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const breakpoint = 768;

const FooterHeading = styled(LH2)`
	position: relative;
	margin-bottom: 0.625rem;
	text-transform: uppercase;
	padding-bottom: 0.1875rem;

	&& > span {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)}
		color: ${tokens.colors.GRAY.G2};
	}
`;
const FooterBlock = styled.div`
	color: ${tokens.colors.GRAY.G3};

	@media (max-width: ${breakpoint}px) {
		margin-bottom: 2.875rem;
	}
`;

const FooterListItem = styled.li`
	display: flex;
	margin-bottom: 0.75rem;
	color: ${tokens.colors.GRAY.G3};
	@media (max-width: ${breakpoint}px) {
		button {
			&:hover {
				color: ${tokens.colors.GRAY.G3};
			}
		}
	}
`;

const FooterBottom = styled.div<{
	isDarkBg: boolean;
}>`
	display: flex;
	width: 100%;
	padding: 0.9375rem;

	@media (min-width: ${breakpoint}px) {
		border-top: ${({ isDarkBg }) =>
			isDarkBg ? 'none' : `1px solid ${tokens.colors.GRAY.G6}`};
		grid-column: 1 / span all;
		max-width: 77rem;
		display: flex;
		justify-content: space-between;
		margin-top: 0rem;

		.social-media-links {
			svg {
				margin-right: 0;
				margin-left: 1rem;
			}
		}
	}

	@media (max-width: ${breakpoint}px) {
		grid-area: bottom;
		padding: 0 ${token('spacing.space.16')} 3.75rem;
		display: flex;
		flex-direction: column-reverse;
	}
`;

const FooterBottomLinks = styled.div<{
	isDarkBg: boolean;
}>`
	display: flex;
	&& > a,
	&& > span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${({ isDarkBg }) =>
			isDarkBg ? tokens.colors.GRAY.G8 : tokens.colors.GRAY.G2};
	}

	&& > a {
		&:hover {
			color: ${tokens.colors.BRAND_COLORS.PURPS};
		}
	}

	.dot {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	}

	@media (min-width: ${breakpoint}px) {
		display: flex;
		grid-auto-flow: row;
		column-gap: ${token('spacing.space.16')};
		justify-content: space-between;
		flex-direction: row-reverse;
	}

	@media (max-width: ${breakpoint}px) {
		border-top: 0.0394rem solid ${tokens.colors.GRAY.G6};
		padding-top: 1.25rem;
		margin-top: 1.25rem;
		display: flex;
		flex-wrap: wrap;

		a {
			margin-bottom: 0.625rem;
		}
	}
`;

const FooterWrapper = styled.footer<{
	isDarkBg: boolean;
	isDropsPromotionPage: boolean;
}>`
	border-top: ${({ isDarkBg }) =>
		`1px solid ${
			isDarkBg ? tokens.colors.GRAY.G5 : tokens.colors.GRAY.G6
		}`};
	background: ${({ isDarkBg, isDropsPromotionPage }) =>
		isDarkBg
			? colors.DARK_PURPLE
			: isDropsPromotionPage
			? 'linear-gradient(to right, #FFDDE2, #FFF5EB)'
			: 'transparent'};
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	justify-items: flex-start;
	align-items: center;
`;

const StoreLinks = styled.div`
	display: flex;
	padding: 8px 16px 8px 8px;
	align-items: center;
	gap: 0.875rem;
	border-radius: 12px;
	border: 1px solid ${tokens.colors.GRAY.G6};
	background: ${tokens.colors.GRAY.G8};
	span:not(.block) {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
	}
`;

const FooterHeader = styled.div`
	display: grid;
	margin: auto;
	width: 100%;

	@media (min-width: ${breakpoint}px) {
		max-width: 77rem;
		justify-items: flex-start;
		padding: ${token('spacing.space.64')} ${token('spacing.space.16')}
			${token('spacing.space.40')};
	}

	@media (max-width: ${breakpoint}px) {
		padding: 2.875rem ${token('spacing.space.16')};
		justify-items: flex-start;
	}

	&& > logo {
		align-self: start;
		justify-self: start;
	}
`;

const FooterContent = styled.div`
	display: grid;
	margin: auto;
	grid-auto-rows: auto;
	padding: 0 ${token('spacing.space.16')};
	width: 100%;
	a {
		text-decoration: none;
		color: ${tokens.colors.GRAY.G3};
		transition: color 0.2s ease;
		&:hover {
			color: ${tokens.colors.BRAND_COLORS.PURPS};
		}
	}

	@media (min-width: ${breakpoint}px) {
		grid-template-columns: repeat(4, 1fr);
		grid-template-rows: auto 2.75rem;
		grid-template-areas:
			'help-1 cities-2 company-3 partner-4'
			'downloads-5 hide-6 hide-7 payments-8';
		column-gap: 5rem;
		max-width: 77rem;
		justify-items: flex-start;
	}
	@media (max-width: ${breakpoint}px) {
		grid-template-columns: repeat(2, 1fr);
		grid-template-rows: auto auto auto auto;
		grid-template-areas:
			'help-1 help-1'
			'cities-2 company-3'
			'partner-4 partner-4'
			'payments-8 payments-8';
		column-gap: 1.5625rem;
	}

	.help-1 {
		grid-area: help-1;
	}
	.downloads-5 {
		grid-area: downloads-5;
		@media (min-width: ${breakpoint}px) {
			transform: translateY(-7.125rem);
			width: 240px;
		}
		@media (max-width: ${breakpoint}px) {
			transform: translateY(0rem);
			display: none;
		}
	}
	.cities-2 {
		grid-area: cities-2;
	}
	.company-3 {
		grid-area: company-3;
	}
	.partner-4 {
		grid-area: partner-4;
	}
	.payments-8 {
		grid-area: payments-8;
		@media (min-width: ${breakpoint}px) {
			transform: translateY(-7.5rem);
		}
		@media (max-width: ${breakpoint}px) {
			transform: translateY(0rem);
		}
	}
`;

const StyledFooterLinkCTA = styled.div`
	a {
		align-items: center;
	}
`;

const footerSocialMediaContainerStylesOverride = css.raw({
	marginLeft: '[-0.375rem]',
});

const footerMailIconStylesOverride = css({
	marginTop: 'space.2',
});

const footerBottomLinksStyles = css({
	display: 'flex',
	gap: 'space.8',
	flexWrap: 'wrap',

	'@media (max-width: 768px)': {
		width: 'min(100%, 21rem)',
	},
});

type FooterElementsProps = {
	host?: string;
	currentPage?: string;
	landingUrl?: string;
	languageCode?: string;
	logo?: any;
	showFooter?: boolean;
	showCitiesList?: boolean;
};

type FooterLink = {
	href: string;
	label: string;
	prefetch?: boolean;
	rel?: string;
	as?: string;
	icon?: JSX.Element;
	onClick?: (...args: any) => void;
};

const GlobalStyle = createGlobalStyle`
	body ${FooterBottom} {
		@media (max-width: ${breakpoint}px) {
			padding-bottom: ${token('spacing.space.80')}
		}
	}
	
	body:has(#book-now-cta) ${FooterBottom} {
		@media (max-width: ${breakpoint}px) {
			padding-bottom: 4.5rem;
		}
	}
`;

const FooterElements = (props: FooterElementsProps) => {
	const intl = useIntlAdapter();
	const { landingUrl, host, languageCode, showCitiesList } = props;
	const shouldShowCitiesList = showCitiesList !== false;
	const footerCityCodes = useZStore(state =>
		getRankedCitiesByKey(state, CITY_SORT_TYPE.FOOTER_CITIES),
	);
	const citiesMap = useZStore(getCitiesMap);
	const footerCitiesCount = useZStore(getFooterCitiesCount);
	const currentCityCode = useZStore(getZCurrentCityCode);
	const [showCallUsOverlay, setShowCallUsOverlay] = useState(false);
	const { query, pathname, asPath } = useRouter();
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const isBookingFlow = doesCurrentRouteIncludeString('/book/', location);
	const isEnglish = languageCode === 'en';
	const isAppTicketsPage = doesCurrentRouteIncludeString('/apps', location);
	const isDropsPromotionPage = doesCurrentRouteIncludeString(
		'/apps/drops',
		location,
	);
	const hideFooterLists = !isAppTicketsPage;
	const isMobile = !PlatformUtils.isDesktop();
	const remainingFooterCitiesCount = Math.max(
		footerCitiesCount - footerCityCodes.length,
		0,
	);

	const copyrightText = useMemo(() => {
		return `© 2014-${new Date().getFullYear()} Headout, 82 Nassau
						St #60351 New York, NY 10038`;
	}, []);

	const openCallUsOverlay = (event: React.MouseEvent<HTMLAnchorElement>) => {
		trackCallInitiated(
			SUPPORT_EVENT_SOURCE.FOOTER,
			getScreenName(pathname),
		);
		setShowCallUsOverlay(true);
		event.currentTarget.blur();
	};

	const closeCallUsOverlay = () => {
		setShowCallUsOverlay(false);
	};

	const getShowMoreText = () => {
		return intl.formatMessage('PLUS_MORE', remainingFooterCitiesCount);
	};

	const shouldHideFooter = () => {
		const { host, showFooter } = props;
		const isMobile = !PlatformUtils.isDesktop();
		const isFooterDisabled = showFooter === false;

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

		return (
			isFooterDisabled ||
			host?.startsWith('book.') ||
			isMobileBookingPage ||
			isMobileProfilePage ||
			isTourSelectionPage ||
			isInWebviewMode ||
			isSupplyPartnerPage ||
			isMobileSearchPage
		);
	};

	const onInitiateHelp = useCallback(() => {
		trackHelpInitiated(
			SUPPORT_EVENT_SOURCE.FOOTER,
			getScreenName(pathname),
		);
	}, [pathname]);

	const onInitiateChat = useCallback(() => {
		trackChatInitiated(
			SUPPORT_EVENT_SOURCE.FOOTER,
			getScreenName(pathname),
		);
		openZendeskChatWidget();
	}, [pathname]);

	const onInitiateEmail = useCallback(() => {
		trackEmailInitiated(
			SUPPORT_EVENT_SOURCE.FOOTER,
			getScreenName(pathname),
		);
	}, [pathname]);

	if (shouldHideFooter()) return null;

	const contactLinks: FooterLink[] = [
		{
			label: intl.t('FT_HELP_CENTER'),
			href: `${
				languageCode && languageCode !== 'en' ? `/${languageCode}` : ''
			}/help/`,
			rel: 'noreferrer noopener',
			icon: <Icon svg={Help} height={12} width={12} />,
			onClick: onInitiateHelp,
		},
		// Disabling chat on discovery pages
		// {
		// 	label: intl.t('FT_CHAT'),
		// 	href: '',
		// 	rel: 'noreferrer noopener',
		// 	icon: <Icon svg={Chatbox} height={12} width={12} />,
		// 	onClick: onInitiateChat,
		// },
		{
			label: intl.t('FT_CALL'),
			href: '',
			rel: 'noreferrer noopener',
			icon: <Icon svg={Phone} height={12} width={12} />,
			onClick: openCallUsOverlay,
		},
		{
			label: intl.t('FT_SUPPORT_MAIL'),
			href: 'mailto:support@headout.com',
			rel: 'noreferrer noopener',
			icon: (
				<Icon
					svg={Mail}
					height={12}
					width={12}
					className={footerMailIconStylesOverride}
				/>
			),
			onClick: onInitiateEmail,
		},
	];

	let headoutLinks: FooterLink[] = [
		{
			label: intl.t('FT_OUR_STORY'),
			href: '/about-us/',
			prefetch: false,
			rel: 'noreferrer noopener',
		},
		{
			label: intl.t('FT_CAREERS'),
			href: '/careers/',
			prefetch: false,
		},
		{
			label: intl.t('FT_NEWSROOM'),
			href: '/newsroom/',
			rel: 'noreferrer noopener',
		},
		{
			label: intl.t('FT_COMPANY_BLOG'),
			href: HEADOUT_STUDIO_LINK,
			prefetch: false,
			rel: 'noreferrer noopener',
		},
		{
			label: intl.t('FT_TRAVEL_BLOG'),
			href: BLOG_LINK,
			prefetch: false,
			rel: 'noreferrer noopener',
		},
		{
			label: intl.t('REVIEWS.plural'),
			href: '/headout-reviews/',
			prefetch: false,
			rel: 'noreferrer noopener',
		},
	];

	const partnerLinks: FooterLink[] = [
		{
			label: intl.t('FT_EXP_PROVIDERS'),
			href: JOIN_HEADOUT_LINK,
		},
		{
			label: intl.t('FT_AFFILIATES_PORTAL'),
			href: AFFILIATES_PORTAL_LINK,
		},
		{
			label: intl.t('CREATORS_AND_INFLUENCERS'),
			href: INFLUENCER_PROGRAM_LINK,
		},
	];

	return (
		<FooterWrapper
			id='Footer'
			isDarkBg={isAppTicketsPage && !isDropsPromotionPage}
			isDropsPromotionPage={isDropsPromotionPage}
		>
			<GlobalStyle />
			<Conditional if={hideFooterLists}>
				<FooterHeader>
					<Logo clickUrl={landingUrl || '/'} whitewash={false} />
				</FooterHeader>

				<FooterContent>
					<FooterBlock className='help-1'>
						<FooterHeading>
							<LSpan>
								{intl.t('STICKY_FOOTER.HEADING.GETHELP')}
							</LSpan>
						</FooterHeading>
						<ul>
							{contactLinks.map((link, index) => {
								return (
									<FooterListItem key={index}>
										{!link?.href ? (
											<LinkCTA
												as='button'
												text={link.label}
												onClick={link.onClick}
												underline={false}
												leadingIcon={link.icon}
												data-qa-marker={`contact-link-${index}`}
											/>
										) : (
											<LinkCTA
												as='anchor'
												href={link?.href}
												text={link.label}
												rel='noreferrer noopener'
												target='_blank'
												underline={false}
												prefetch={false}
												leadingIcon={link.icon}
												onClick={link.onClick}
												data-qa-marker={`contact-link-${index}`}
											/>
										)}
									</FooterListItem>
								);
							})}
						</ul>
					</FooterBlock>
					<FooterBlock className='downloads-5'>
						<StoreLinks>
							<Image
								src={DOWNLOAD_APP_QR}
								width={DOWNLOAD_APP_QR_DIM}
								height={DOWNLOAD_APP_QR_DIM}
								alt='QR code to download the Headout app'
							/>{' '}
							<LSpan>{intl.t('CMN_DOWNLOAD_HEADOUT')}</LSpan>
						</StoreLinks>
					</FooterBlock>

					<Conditional if={shouldShowCitiesList}>
						<FooterBlock className='cities-2'>
							<FooterHeading>
								<LSpan>
									{intl.t('STICKY_FOOTER.HEADING.CITIES')}
								</LSpan>
							</FooterHeading>
							<ul>
								{footerCityCodes.map((cityCode, index) => {
									const currentLang = languageCode
										? languageCode
												?.toUpperCase()
												?.replace(/-/g, '_')
										: 'EN';
									const city = citiesMap?.[cityCode];
									const url = city?.urlSlugs?.[currentLang];

									return (
										<FooterListItem key={index}>
											<LinkCTA
												as='anchor'
												href={url}
												text={city?.displayName}
												rel='noreferrer noopener'
												target='_blank'
												underline={false}
												data-qa-marker={`city-${cityCode}`}
											/>
										</FooterListItem>
									);
								})}
								<Conditional
									if={remainingFooterCitiesCount > 0}
								>
									<FooterListItem>
										<LinkCTA
											as='anchor'
											href={`${
												!isEnglish
													? `/${languageCode}`
													: ''
											}/cities`}
											text={getShowMoreText()}
											rel='noreferrer noopener'
											target='_blank'
											underline={false}
										/>
									</FooterListItem>
								</Conditional>
							</ul>
						</FooterBlock>
					</Conditional>

					<FooterBlock className='company-3'>
						<FooterHeading>
							<LSpan>{intl.t('CMN_HEADOUT')}</LSpan>
						</FooterHeading>
						<ul>
							{headoutLinks.map((link, index) => (
								<FooterListItem key={index}>
									<LinkCTA
										as='anchor'
										href={link.href}
										text={link.label}
										rel='noreferrer noopener'
										target='_blank'
										prefetch={link.prefetch}
										underline={false}
										data-qa-marker={`company-link-${index}`}
									/>
								</FooterListItem>
							))}
						</ul>
					</FooterBlock>

					<FooterBlock className='partner-4'>
						<FooterHeading>
							<LSpan>{intl.t('CMN_PARTNERS')}</LSpan>
						</FooterHeading>
						<ul>
							{partnerLinks.map((link, index) => (
								<FooterListItem key={index}>
									<LinkCTA
										as='anchor'
										isExternalLink={true}
										href={link.href}
										text={link.label}
										rel='noreferrer noopener'
										target='_blank'
										prefetch={false}
										underline={false}
										data-qa-marker={`partner-link-${index}`}
									/>
								</FooterListItem>
							))}
						</ul>
					</FooterBlock>
					<FooterBlock className='payments-8'>
						<FooterHeading>
							<LSpan>
								{intl.t(
									'STICKY_FOOTER.HEADING.ACCEPTED_PAYMENTS',
								)}
							</LSpan>
						</FooterHeading>
						<AcceptedMethods />
					</FooterBlock>
				</FooterContent>
			</Conditional>
			<FooterBottom isDarkBg={isAppTicketsPage && !isDropsPromotionPage}>
				<FooterBottomLinks
					isDarkBg={isAppTicketsPage && !isDropsPromotionPage}
					className='FooterBottomLinks'
				>
					<Box className={footerBottomLinksStyles}>
						<StyledFooterLinkCTA>
							<LinkCTA
								as='anchor'
								href={'/terms-of-use'}
								prefetch={false}
								text={intl.t('FT_TERMS_USE')}
								rel='noreferrer noopener'
								target='_blank'
								underline={false}
								size='small'
							/>
						</StyledFooterLinkCTA>
						<span className='dot' aria-hidden='true'>
							•
						</span>
						<StyledFooterLinkCTA>
							<LinkCTA
								as='anchor'
								href={'/privacy-policy'}
								text={intl.t('FT_PRIVACY_POLICY')}
								rel='noreferrer noopener'
								target='_blank'
								underline={false}
								size='small'
							/>
						</StyledFooterLinkCTA>
						<span className='dot' aria-hidden='true'>
							•
						</span>
						<StyledFooterLinkCTA>
							<LinkCTA
								as='anchor'
								href={'/company-details'}
								prefetch={false}
								text={intl.t('COMPANY_DETAILS_CONTENT.title')}
								rel='noreferrer noopener'
								target='_blank'
								underline={false}
								size='small'
							/>
						</StyledFooterLinkCTA>
					</Box>
					<span>{copyrightText}</span>
				</FooterBottomLinks>
				<SocialMedia
					isDarkBg={isAppTicketsPage && !isDropsPromotionPage}
					currentCityCode={currentCityCode ?? undefined}
					containerStylesOverride={
						isMobile ? footerSocialMediaContainerStylesOverride : {}
					}
				/>
			</FooterBottom>
			<CallUs isOpen={showCallUsOverlay} onClose={closeCallUsOverlay} />
		</FooterWrapper>
	);
};

/**
 * Hook-based replacement for `connect(mapStateToProps, null)`. Uses individual
 * selectors (each returning a primitive / stable value) combined into props, so
 * the footer only re-renders when a value it actually uses changes — and it
 * stays out of react-redux's `connect` nested-subscription tree, which is what
 * loops (React #185) when next-redux-wrapper dispatches HYDRATE during render on
 * client-side navigation.
 */
const Footer = (props: any) => {
	const stateProps = useAppSelector(state => ({
		host: getHost(state),
		landingUrl: getUserLandingUrl(state),
		currentPage: getCurrentPage(state),
		languageCode: getCurrentLanguageCode(state),
		logo: getDomainLogoConfig(state),
		showCitiesList: getDomainConfig(state)?.['showCitiesList'],
		showFooter: getDomainConfig(state)?.['showFooter'],
	}));

	return <FooterElements {...props} {...stateProps} />;
};

export default Footer;
