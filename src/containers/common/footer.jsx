import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { connect } from 'react-redux';
import { List } from 'immutable';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import {
	AFFILIATES_PORTAL_LINK,
	BLOG_LINK,
	COMPANY_BLOG_LINK,
	HUB_LINK,
	JOIN_HEADOUT_LINK,
	POWERED_BY_HEADOUT,
	TOP_PERFORMING_CITIES,
} from 'Constants/constants';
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
import Logo from './logo';
import SocialMedia from 'Components/common/socialMedia';
import {
	constructCityURL,
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getSourceFromUrl,
} from 'Utils/urlUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';

const FooterElements = props => {
	const {
		landingUrl,
		city: { citiesMap },
		currentCityCode,
		host,
		languageCode,
		logo: { showLogo, showPoweredLogo },
		showCitiesList,
	} = props;
	const { query, pathname, asPath } = useRouter();
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang } = query;

	const getShowMoreText = () => {
		const citiesCount = props.cityCodes.size - 7;
		return `+${citiesCount} more`;
	};

	const shouldHideFooter = () => {
		const { host, showFooter } = props;
		const isMobile = !PlatformUtils.isDesktop();
		const isMobileProfilePage =
			isMobile && doesCurrentRouteIncludeString('profile', location);
		const isMobileBookingPage =
			isMobile && doesCurrentRouteIncludeString('/book/', location);
		const isTourSelectionPage =
			doesCurrentRouteIncludeString('svg-tours', location) ||
			doesCurrentRouteIncludeString('seatmap-tours', location);
		const isMobileSearchPage =
			!PlatformUtils.isDesktop() &&
			doesCurrentRouteIncludeString('/search/', location);
		const isInWebviewMode =
			getSourceFromUrl(location) === 'ios_app' ||
			getSourceFromUrl(location) === 'android_app';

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
		<div className='footer-wrapper' itemScope>
			<div className='footer'>
				<div className='branding'>
					<Logo
						clickUrl={
							getWhitelistedCategoryUrl({ host }) ||
							landingUrl ||
							constructCityURL({
								currentCityCode,
								citiesMap,
								lang,
							})
						}
						whitewash={false}
						ampWidth={138}
						ampHeight={22}
					/>
					<Conditional if={showLogo && showPoweredLogo}>
						<div className='powered-by-logo-image-wrapper'>
							<img
								src={POWERED_BY_HEADOUT}
								className='powered-by-logo-image'
								alt='Powered By Headout'
							/>
						</div>
					</Conditional>
					<div className='headout-description'>
						<span>{strings.FT_HEADOUT_EXPERIENCE}</span>
					</div>
					<div className='made-with-love'>
						<LSpan className='text'>
							{strings.FT_MADE_WITH_LOVE_IN_HEADOUT}
						</LSpan>
					</div>

					<div className='headout-address'>
						<div className='address-block'>
							Headout, Inc.
							<br />
							1501 Broadway, 12th Floor, Suite 12036, New York, NY
							10036
						</div>

						<div className='address-block'>
							Headout UK Ltd
							<br />
							14 Grays Inn Road, London, WC1X 8HN, UK
						</div>
						<div className='address-block'>
							Headout Technologies - FZE
							<br />
							DSO-THUB-1D-FXD-175,Dubai Silicon Oasis, Dubai, UAE
						</div>
					</div>
				</div>
				<Conditional if={showCitiesList}>
					<div className='cities'>
						<div className='footer-heading'>
							<LSpan>
								{strings.STICKY_FOOTER.HEADING.CITIES}
							</LSpan>
						</div>
						{TOP_PERFORMING_CITIES.map((item, index) => {
							const currentLang = languageCode
								? languageCode
										?.toUpperCase()
										?.replace(/-/g, '_')
								: 'EN';
							const url = citiesMap
								.get(item)
								.get('urlSlugs')
								.get(currentLang);

							const pagesHref = `/[lang]/cities/[city]?city=${citiesMap
								.get(item)
								.get('cityCode')
								.toLowerCase()}&lang=${currentLang}`;

							return (
								<div key={index}>
									<Link href={pagesHref} as={url} key={index}>
										<a>
											{citiesMap
												.get(item)
												.get('displayName')}
										</a>
									</Link>
								</div>
							);
						})}
						<div>
							<Link
								as={`${
									languageCode !== 'en'
										? `/${languageCode}`
										: ''
								}/cities`}
								href={`${
									languageCode !== 'en' ? `/[lang]` : ''
								}/cities`}
								passHref={true}
							>
								<a>{getShowMoreText()}</a>
							</Link>
						</div>
					</div>
				</Conditional>
				<div className='about-us'>
					<div className='footer-heading'>
						<LSpan>{strings.CMN_HEADOUT}</LSpan>
					</div>
					<div>
						<Link
							prefetch={false}
							as={'/about-us'}
							href={'/about-us'}
						>
							<a rel='noreferrer noopener' target='_blank'>
								{strings.FT_ABOUT_US}
							</a>
						</Link>
					</div>
					<div>
						<Link
							as={`${
								languageCode ? `/${languageCode}` : ''
							}/help`}
							href={`${languageCode ? `/[lang]` : ''}/help`}
						>
							<a rel='noreferrer noopener' target='_blank'>
								{strings.HELP_PAGE.HELP}
							</a>
						</Link>
					</div>
					<div>
						<Link
							prefetch={false}
							href={'/careers'}
							as={'/careers'}
						>
							<a
								rel='nofollow noreferrer noopener'
								target='_blank'
							>
								{strings.FT_CAREERS}
							</a>
						</Link>
					</div>
					<div>
						<Link href={BLOG_LINK} prefetch={false}>
							<a rel='noreferrer noopener' target='_blank'>
								{strings.FT_BLOG}
							</a>
						</Link>
					</div>
					<div>
						<Link href={COMPANY_BLOG_LINK} prefetch={false}>
							<a rel='noreferrer noopener' target='_blank'>
								{strings.FT_COMPANY_BLOG}
							</a>
						</Link>
					</div>
				</div>
				<div className='partner'>
					<div className='footer-heading'>
						<LSpan>{strings.CMN_PARTNERS}</LSpan>
					</div>

					<div>
						<Link href={JOIN_HEADOUT_LINK} prefetch={false}>
							<a rel='noreferrer noopener' target='_blank'>
								{strings.FT_JOIN_HEADOUT}
							</a>
						</Link>
					</div>
					<div>
						<Link href={HUB_LINK} prefetch={false}>
							<a rel='noreferrer noopener' target='_blank'>
								{strings.FT_HUB}
							</a>
						</Link>
					</div>
					<div>
						<Link href={AFFILIATES_PORTAL_LINK} prefetch={false}>
							<a rel='noreferrer noopener' target='_blank'>
								{strings.FT_AFFILIATES_PORTAL}
							</a>
						</Link>
					</div>
				</div>
				<div className='footer-bottom'>
					<div className='footer-bottom-links'>
						<div>
							<Link
								href={'/privacy-policy'}
								as={'/privacy-policy'}
							>
								<a rel='noreferrer noopener' target='_blank'>
									{strings.FT_PRIVACY_POLICY}
								</a>
							</Link>
						</div>
						<div>
							<Link
								prefetch={false}
								href={'/terms-of-use'}
								as={'/terms-of-use'}
							>
								<a rel='noreferrer noopener' target='_blank'>
									{strings.FT_TERMS_USE}
								</a>
							</Link>
						</div>
					</div>

					<SocialMedia />
				</div>
			</div>
		</div>
	);
};

FooterElements.propTypes = {
	city: PropTypes.object.isRequired,
	host: PropTypes.string.isRequired,
	currentPage: PropTypes.string.isRequired,
	landingUrl: PropTypes.string,
	currentCityCode: PropTypes.string,
	cityCodes: PropTypes.instanceOf(List).isRequired,
	languageCode: PropTypes.string,
	logo: PropTypes.object.isRequired,
	showFooter: PropTypes.bool.isRequired,
	showCitiesList: PropTypes.bool.isRequired,
};

const mapStateToProps = state => ({
	city: state.get('city'),
	host: getHost(state),
	landingUrl: getUserLandingUrl(state),
	cityCodes: getDiscoverableCityCodes(state),
	currentPage: getCurrentPage(state),
	currentCityCode: getCurrentCityCode(state),
	languageCode: getCurrentLanguageCode(state),
	logo: getDomainLogoConfig(state),
	showCitiesList: getDomainConfig(state, ['showCitiesList']),
	showFooter: getDomainConfig(state, ['showFooter']),
});

const Footer = connect(mapStateToProps, null)(FooterElements);

export default Footer;
