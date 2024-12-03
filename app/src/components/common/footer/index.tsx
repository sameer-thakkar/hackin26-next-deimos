import { headers } from 'next/headers';
import Link from 'next/link';
import { fetchCities } from 'app/src/api/city';
import { fetchDomainConfig } from 'app/src/api/domain';
import { getCitiesMap } from 'app/src/utils/city';
import {
	checkIfDesktop,
	getCityCodeFromCookies,
	getLanguageCodeFromParams,
	getPathFromHeaders,
} from 'app/src/utils/headers';
import { getDomainFromHost } from 'app/src/utils/host';
import { getDictionary } from 'app/src/utils/localization';
import { formatString } from 'app/src/utils/strings';
import { doesPathContainsString } from 'app/src/utils/url';

import { cx } from '@headout/pixie/css';

import AcceptedMethods from 'Containers/common/acceptedPayments';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import SocialMedia from 'Components/common/socialMedia';

import { MailIcon, MessageIcon, PhoneIcon } from 'Assets/svg/contact';
import { HelpIcon } from 'Assets/svg/header/HelpIcon';

import {
	AFFILIATES_PORTAL_LINK,
	BLOG_LINK,
	DOWNLOAD_APP_QR,
	DOWNLOAD_APP_QR_DIM,
	FOOTER_CONTACT_ICON_DIM,
	HEADOUT_STUDIO_LINK,
	HEADOUT_SUPPORT_LINE,
	INFLUENCER_PROGRAM_LINK,
	JOIN_HEADOUT_LINK,
	TOP_PERFORMING_CITIES,
} from 'Constants/constants';

import { getWhitelistedCategoryUrl } from '../../../utils/category';
import Logo from '../logo';

import {
	citiesSection,
	companySection,
	downloadSection,
	footerBlock,
	footerContent,
	footerHeader,
	footerHeading,
	footerListItem,
	footerRecipe,
	helpSection,
	partnerSection,
	paymentsSection,
	storeLinks,
} from './styles';
import type { FooterLink, TProps } from './types';

const Footer = async ({ languageParam }: TProps) => {
	const headersList = headers();
	const host = headersList.get('host') as string;
	const isDesktop = checkIfDesktop();
	const languageCode = getLanguageCodeFromParams({ languageParam });
	const pathName = getPathFromHeaders();
	const isEnglish = languageCode === 'en';

	const [dictionary, cities, domainConfig] = await Promise.all([
		getDictionary({ lang: languageCode }),
		fetchCities({ isDesktop, languageCode }),
		fetchDomainConfig({ domain: getDomainFromHost(host) }),
	]);

	const citiesMap = getCitiesMap(cities);
	const discoverableCitiesCount = cities.filter(
		city => city.discoverable,
	).length;
	const { showCitiesList } = domainConfig;
	const currentCityCode = getCityCodeFromCookies();

	const isAppTicketsPage = doesPathContainsString({
		path: pathName,
		stringToCheck: '/apps',
	});
	const hideFooterLists = !isAppTicketsPage;

	const { footerWrapper, footerBottom, footerBottomLinks } = footerRecipe({
		background: isAppTicketsPage ? 'dark' : 'light',
	});

	const contactLinks: FooterLink[] = [
		{
			label: dictionary.FT_HELP_CENTER,
			href: `${
				languageCode && languageCode !== 'en' ? `/${languageCode}` : ''
			}/help/`,
			rel: 'noreferrer noopener',
			icon: <HelpIcon width={FOOTER_CONTACT_ICON_DIM} />,
		},
		{
			label: dictionary.FT_CHAT,
			href: '',
			rel: 'noreferrer noopener',
			icon: <MessageIcon />,
			// onClick: openZendeskChatWidget,
		},
		{
			label: dictionary.FT_CALL,
			href: `tel:${HEADOUT_SUPPORT_LINE}`,
			rel: 'noreferrer noopener',
			icon: <PhoneIcon />,
		},
		{
			label: dictionary.FT_SUPPORT_MAIL,
			href: 'mailto:support@headout.com',
			rel: 'noreferrer noopener',
			icon: <MailIcon />,
		},
	];

	const headoutLinks: FooterLink[] = [
		{
			label: dictionary.FT_OUR_STORY,
			href: '/about-us/',
			prefetch: false,
			rel: 'noreferrer noopener',
		},
		{
			label: dictionary.FT_CAREERS,
			href: '/careers/',
			prefetch: false,
		},
		{
			label: dictionary.FT_NEWSROOM,
			href: '/newsroom/',
			rel: 'noreferrer noopener',
		},
		{
			label: dictionary.FT_COMPANY_BLOG,
			href: HEADOUT_STUDIO_LINK,
			prefetch: false,
			rel: 'noreferrer noopener',
		},
		{
			label: dictionary.FT_TRAVEL_BLOG,
			href: BLOG_LINK,
			prefetch: false,
			rel: 'noreferrer noopener',
		},
	];

	const partnerLinks: FooterLink[] = [
		{
			label: dictionary.FT_EXP_PROVIDERS,
			href: JOIN_HEADOUT_LINK,
		},
		{
			label: dictionary.FT_AFFILIATES_PORTAL,
			href: AFFILIATES_PORTAL_LINK,
		},
		{
			label: dictionary.CREATORS_AND_INFLUENCERS,
			href: INFLUENCER_PROGRAM_LINK,
		},
	];

	return (
		<footer
			id='Footer'
			className={footerWrapper}
			data-qa-marker={'main-footer'}
		>
			<Conditional if={hideFooterLists}>
				<h2 className={footerHeader}>
					<Logo
						host={host}
						clickUrl={getWhitelistedCategoryUrl({ host }) || '/'}
						whitewash={false}
					/>
				</h2>

				<div className={footerContent}>
					<div className={cx(footerBlock, helpSection)}>
						<h2
							className={footerHeading}
							data-qa-marker={'get-help'}
						>
							<span>
								{dictionary.STICKY_FOOTER.HEADING.GETHELP}
							</span>
						</h2>
						<ul>
							{contactLinks.map((link, index) => {
								return (
									<li key={index} className={footerListItem}>
										{link?.onClick ? (
											<a
												onClick={link.onClick}
												data-qa-marker={`contact-link-${index}`}
											>
												{link.icon}
												{link.label}
											</a>
										) : (
											<Link
												prefetch={false}
												href={link?.href}
												as={link?.as}
												rel='noreferrer noopener'
												target='_blank'
												data-qa-marker={`contact-link-${index}`}
											>
												{link.icon}
												{link.label}
											</Link>
										)}
									</li>
								);
							})}
						</ul>
					</div>
					<div className={cx(footerBlock, downloadSection)}>
						<div className={storeLinks}>
							<Image
								src={DOWNLOAD_APP_QR}
								width={DOWNLOAD_APP_QR_DIM}
								height={DOWNLOAD_APP_QR_DIM}
								alt={dictionary.VOUCHER.SCAN_CODES}
							/>{' '}
							<span>{dictionary.CMN_DOWNLOAD_HEADOUT}</span>
						</div>
					</div>

					<Conditional if={showCitiesList}>
						<div className={cx(footerBlock, citiesSection)}>
							<h2
								className={footerHeading}
								data-qa-marker={'top-cities'}
							>
								<span>
									{dictionary.STICKY_FOOTER.HEADING.CITIES}
								</span>
							</h2>
							<ul>
								{TOP_PERFORMING_CITIES.map((item, index) => {
									const currentLang = languageCode
										? languageCode
												?.toUpperCase()
												?.replace(/-/g, '_')
										: 'EN';
									const url =
										citiesMap?.[item]?.urlSlugs?.[
											currentLang
										];

									return (
										<li
											key={index}
											className={footerListItem}
											data-qa-marker={`city-${item}`}
										>
											<Link href={url} target={'_blank'}>
												{citiesMap?.[item]?.displayName}
											</Link>
										</li>
									);
								})}
								<li className={footerListItem}>
									<Link
										href={`${
											!isEnglish ? `/${languageCode}` : ''
										}/cities`}
										target={'_blank'}
									>
										{formatString(
											dictionary.PLUS_MORE,
											discoverableCitiesCount! - 7,
										)}
									</Link>
								</li>
							</ul>
						</div>
					</Conditional>

					<div className={cx(footerBlock, companySection)}>
						<div
							className={footerHeading}
							data-qa-marker={'about-company'}
						>
							<span>{dictionary.CMN_HEADOUT}</span>
						</div>
						<ul>
							{headoutLinks.map((link, index) => (
								<li key={index} className={footerListItem}>
									<Link
										prefetch={false}
										href={link.href}
										as={link.as}
										rel='noreferrer noopener'
										target='_blank'
										data-qa-marker={`company-link-${index}`}
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</div>

					<div className={cx(footerBlock, partnerSection)}>
						<h2
							className={footerHeading}
							data-qa-marker={'partners'}
						>
							<span>{dictionary.CMN_PARTNERS}</span>
						</h2>
						<ul>
							{partnerLinks.map((link, index) => (
								<li key={index} className={footerListItem}>
									<Link
										prefetch={false}
										href={link.href}
										as={link.as}
										rel='noreferrer noopener'
										target='_blank'
										data-qa-marker={`partner-link-${index}`}
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</div>
					<div className={cx(footerBlock, paymentsSection)}>
						<h2 className={footerHeading}>
							<span>
								{
									dictionary.STICKY_FOOTER.HEADING
										.ACCEPTED_PAYMENTS
								}
							</span>
						</h2>
						<AcceptedMethods />
					</div>
				</div>
			</Conditional>
			<div className={footerBottom}>
				<div className={footerBottomLinks}>
					<Link
						prefetch={false}
						href={'/terms-of-use'}
						as={'/terms-of-use'}
						rel='noreferrer noopener'
						target='_blank'
					>
						{dictionary.FT_TERMS_USE}
					</Link>
					<span className='dot-2' aria-hidden='true'>
						•
					</span>
					<Link
						href={'/privacy-policy'}
						as={'/privacy-policy'}
						rel='noreferrer noopener'
						target='_blank'
					>
						{dictionary.FT_PRIVACY_POLICY}
					</Link>
					<span className='dot-1' aria-hidden='true'>
						•
					</span>
					<span>
						© Headout Inc, 82 Nassau St #60351 New York, NY 10038
					</span>
				</div>
				<SocialMedia
					isDarkBg={isAppTicketsPage}
					currentCityCode={currentCityCode}
				/>
			</div>
		</footer>
	);
};

export default Footer;
