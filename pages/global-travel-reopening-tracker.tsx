import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { Dropdown as Select } from '@headout/aer';

import Accordion from 'Components/common/covid19Travel/accordion';
import AttractionCards from 'Components/common/covid19Travel/attractionCards';
import Banner from 'Components/common/covid19Travel/banner';
import CountryCarousel from 'Components/common/covid19Travel/countryCarousel';
import {
	ContentWrapper,
	FilterWrapper,
	H2,
	Markdown,
} from 'Components/common/covid19Travel/elements';
import GlobalMap from 'Components/common/covid19Travel/globalMap';
import Header, {
	HeaderDropdown,
	HeaderLink,
} from 'Components/common/covid19Travel/header';
import InternationalBannerContent, {
	LiveUpdates,
} from 'Components/common/covid19Travel/internationalBannerContent';
import JumpLink from 'Components/common/covid19Travel/jumpLink';
import LinkCTA from 'Components/common/covid19Travel/linkCta';
import MoreReadsCarousel from 'Components/common/covid19Travel/moreReadsCarousel';
import ShareBar from 'Components/common/covid19Travel/shareBar';
import ShareButtons from 'Components/common/covid19Travel/shareButtons';
import Tabs, { TabPane } from 'Components/common/covid19Travel/tabs';

import { CLOSE } from 'Assets/commonSvgs';

import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import {
	AIRTABLE_BASE_LINK,
	ATTRACTION_TRACKER_AIRTABLE_LINK,
	COVID_PAGES_MORE_READS,
} from 'Constants/constants';

import chevronDown from 'Static/svg/desktop/chevronDown.svg';
import fonts from 'Static/typography/fonts';

const SubHeader = styled.div`
	height: 68px;
	width: 100%;
	border: 1px solid #dadada;
	position: sticky;
	background: white;
	margin-bottom: 32px;
	top: 0;
	z-index: 11;

	${LiveUpdates} {
		color: #fff;
		transition: margin-left 0.4s ease-in-out, opacity 0.3s ease-in-out !important;
	}

	@media (max-width: 768px) {
		height: 46px;
		margin-bottom: 24px;

		${LiveUpdates} {
			display: none;
		}
	}
`;

const SubHeaderInternal = styled.div`
	max-width: 1200px;
	padding: 0 16px;
	margin: 0 auto;
	height: 100%;
	align-items: center;
	justify-content: center;
	display: grid;
	grid-template-columns: repeat(6, max-content);
	grid-column-gap: 64px;

	@media (max-width: 768px) {
		grid-column-gap: 24px;
		overflow-x: auto;
		justify-content: unset;
	}
`;

const SubHeaderItem = ({ to, children }: any) => {
	return (
		<div
			css={`
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 18px !important;
				line-height: 20px !important;
				cursor: pointer;

				@media (max-width: 768px) {
					font-size: 14px !important;
					line-height: 160% !important;
				}
			`}
		>
			<JumpLink to={to}>{children}</JumpLink>
		</div>
	);
};

const MobileDisclaimerPopup = styled.div`
	background: #444444;
	color: #fff;
	font-family: ${fonts.HALYARD.TEXT};
	font-style: normal;
	font-weight: normal;
	font-size: 12px;
	line-height: 19px;
	border-radius: 4px;
	padding: 10px 14px;
	display: grid;
	align-items: center;
	grid-template-columns: auto auto;
	justify-content: space-between;
	grid-gap: 8px;
	position: fixed;
	bottom: 55px;
	left: 50%;
	transform: translateX(-50%);
	width: calc(100% - 28px - 16px);
	z-index: 11;

	path {
		stroke: #fff;
	}
`;

type pageDataType = {
	topCountries: { name: string; flagImage: any }[];
	accordions: { heading: string; body: string }[];
	metaDescription: string;
	seoTitle: string;
	bannerImage: string;
	mobileBannerImage: string;
	bannerIntroduction: string;
	internationalTravelContent: string;
	internationalTravelHeading: string;
	topInternationalContent: string;
	topInternationalHeading: string;
	mainHeading: string;
	liveStatusHeading: string;
	liveStatusContent: string;
	internationalTravelRecommendationsContent: string;
	internationalTravelRecommendationsHeading: string;
	postCovidContent: string;
	postCovidHeading: string;
	domesticTravelContent: string;
	domesticTravelHeading: string;
};

const filterAttractionData = ({ attractions, filter }: any) => {
	return {
		open: attractions.open.filter((item: any) => {
			if (
				(filter.country.value === 'All' ||
					item.fields['Country Name'] === filter.country.value) &&
				(filter.category.value === 'All' ||
					item.fields.Category?.includes(filter.category.value))
			)
				return true;
		}),
		reopening: attractions.reopening.filter((item: any) => {
			if (
				(filter.country.value === 'All' ||
					item.fields['Country Name'] === filter.country.value) &&
				(filter.category.value === 'All' ||
					item.fields.Category?.includes(filter.category.value))
			)
				return true;
		}),
		closed: attractions.closed.filter((item: any) => {
			if (
				(filter.country.value === 'All' ||
					item.fields['Country Name'] === filter.country.value) &&
				(filter.category.value === 'All' ||
					item.fields.Category?.includes(filter.category.value))
			)
				return true;
		}),
	};
};

const InternationalPage = ({
	pageData: {
		topCountries,
		accordions,
		metaDescription,
		seoTitle,
		bannerImage,
		mobileBannerImage,
		bannerIntroduction,
		internationalTravelContent,
		internationalTravelHeading,
		topInternationalContent,
		topInternationalHeading,
		mainHeading,
		liveStatusHeading,
		liveStatusContent,
		internationalTravelRecommendationsContent,
		internationalTravelRecommendationsHeading,
		postCovidContent,
		postCovidHeading,
		domesticTravelContent,
		domesticTravelHeading,
	},
	attractionData,
	covidRestrictionsData,
}: any) => {
	const [filter, setFilter] = React.useState({
		country: { label: 'Italy', value: 'Italy' },
		category: { label: 'All', value: 'All' },
	});
	const [isHeaderSticky, setSticky] = React.useState(false);
	const headerRef = useRef(null);
	const handleScroll = () => {
		if (headerRef && headerRef.current) {
			setSticky(
				(headerRef.current as any).getBoundingClientRect().top <= 0,
			);
		}
	};

	useEffect(() => {
		window.addEventListener('scroll', handleScroll, { passive: true });

		return () => {
			window.removeEventListener('scroll', () => handleScroll);
		};
	}, []);

	const [attractions, setAttractions] = React.useState({
		...attractionData.attractions,
	});

	// @ts-expect-error TS(7034): Variable 'categories' implicitly has type 'any[]' ... Remove this comment to see the full error message
	let categories = [];
	attractionData.attractions.open.forEach((item: any) => {
		if (item.fields['Country Name'] === filter.country.value)
			categories.push(item.fields.Category);
	});
	attractionData.attractions.closed.forEach((item: any) => {
		if (item.fields['Country Name'] === filter.country.value)
			categories.push(item.fields.Category);
	});
	attractionData.attractions.reopening.forEach((item: any) => {
		if (item.fields['Country Name'] === filter.country.value)
			categories.push(item.fields.Category);
	});
	// @ts-expect-error TS(7005): Variable 'categories' implicitly has an 'any[]' ty... Remove this comment to see the full error message
	categories = Array.from(new Set(categories.flat())).sort();

	React.useEffect(() => {
		setAttractions(
			filterAttractionData({
				attractions: attractionData.attractions,
				filter,
			}),
		);
	}, [setAttractions, filter, attractionData.attractions]);

	const isMobile = !PlatformUtils.isDesktop();
	const pageUrl = `${getBaseUrl()}/global-travel-reopening-tracker/`;

	const [showMobileWarning, setShowWarning] = React.useState(
		isMobile ? true : false,
	);

	return (
		<>
			{/* @ts-expect-error TS(2322): Type '{ children: Element[]; metaDescription: any;... Remove this comment to see the full error message */}
			<HelmetUtilities
				metaDescription={metaDescription}
				isNoIndex={false}
				title={seoTitle}
				canonicalUrl={pageUrl}
			>
				<meta
					property='og:title'
					content='Global Travel Reopening Tracker'
				/>
				<meta
					property='og:description'
					content="Here's everything you need to know about Post COVID-19 traveling. Check out the live status of top 800+ tourist attractions around the world, international travel recommendations, and lockdown measures and tips for traveling in the post COVID era."
				/>
				<meta
					property='og:image'
					content='https://cdn-imgix-open.headout.com/Post+Covid+19+Travel/Global+Travel+Reopening+Tracker+Social+Media.jpg'
				/>
				<meta property='og:url' content={pageUrl} />
				<meta
					name='twitter:title'
					content='Global Travel Reopening Tracker'
				/>
				<meta
					name='twitter:description'
					content="Here's everything you need to know about Post COVID-19 traveling. Check out the live status of top 800+ tourist attractions around the world, international travel recommendations, and lockdown measures and tips for traveling in the post COVID era."
				/>
				<meta
					name='twitter:image'
					content='https://cdn-imgix-open.headout.com/Post+Covid+19+Travel/Global+Travel+Reopening+Tracker+Social+Media.jpg'
				/>
				<meta name='twitter:card' content='summary_large_image' />
				<link
					href='https://api.tiles.mapbox.com/mapbox-gl-js/v1.3.1/mapbox-gl.css'
					rel='stylesheet'
				/>
			</HelmetUtilities>

			<Header isMobile={isMobile} isSticky={false}>
				<HeaderDropdown
					isMobile={isMobile}
					name='Covid 19 Travel'
					links={[
						{
							text: 'Attractions Reopening',
							href: '/post-covid-19-tourist-attractions-reopening',
						},
						{
							text: 'Travel Restrictions',
							href: '/covid-travel-restrictions',
						},
					]}
				/>
				<HeaderLink text='Visit Headout' href='/' />
			</Header>
			<Banner
				imageUrl={isMobile ? mobileBannerImage : bannerImage}
				international
			>
				<InternationalBannerContent
					heading={mainHeading}
					introduction={bannerIntroduction}
				/>
			</Banner>
			<ShareButtons
				tweet={`The world is reopening and it's time to plan your first post-COVID vacation. Check out this interactive Global Reopening Tracker  🗺️ #headout #worldisreopening #travelagain`}
				facebookQuote={`The world is reopening and it's time to plan your first post-COVID vacation.`}
				facebookHashtag={`#headout`}
				type='side'
				url={pageUrl}
			/>
			<SubHeader ref={headerRef}>
				<SubHeaderInternal>
					<LiveUpdates
						css={
							isHeaderSticky
								? { marginLeft: '0%', opacity: '1' }
								: {
										marginLeft: 'calc(-100% - 64px - 24px)',
										opacity: '0',
								  }
						}
					/>
					<SubHeaderItem to='tourist-destinations'>
						Country Tracker
					</SubHeaderItem>
					<SubHeaderItem to='top-attractions'>
						Attractions Tracker
					</SubHeaderItem>
					<SubHeaderItem to='travel-recommendations'>
						Where should you travel
					</SubHeaderItem>
					<SubHeaderItem to='post-covid-essentials'>
						Future of Travel
					</SubHeaderItem>
					<SubHeaderItem to='domestic-travel'>
						Domestic Travel
					</SubHeaderItem>
				</SubHeaderInternal>
			</SubHeader>
			<ContentWrapper>
				<section>
					<div
						css={`
							font-family: ${fonts.HALYARD.DISPLAY};
							font-style: normal;
							font-weight: 500;
							font-size: 40px;
							line-height: 44px;
							margin-bottom: 24px;
						`}
					>
						{internationalTravelHeading}
					</div>
					<Markdown source={internationalTravelContent} />
				</section>
				<section>
					<H2 id='tourist-destinations'>{topInternationalHeading}</H2>
					<Markdown source={topInternationalContent} />
					<ShareBar
						tweet={`The world is reopening and it's time to plan your first post-COVID vacation. Check out this interactive Global Reopening Tracker  🗺️ #headout #worldisreopening #travelagain`}
						facebookQuote={`The world is reopening and it's time to plan your first post-COVID vacation.`}
						facebookHashtag={`#headout`}
						shareUrl={pageUrl}
						embedCode={`<div><iframe title='top-international-tourist-destinations-table' src='${getBaseUrl()}/top-tourist-destinations-table' frameBorder='0' width='100%' height='533'></iframe><a href="${pageUrl}" style="display: block;margin-top: 16px;font-size: 12px;line-height: 19px;color: #666666;">Data compiled by <span style="color: #8000ff;">Headout</span></a></div>`}
					/>
					<iframe
						title='top-international-tourist-destinations-table'
						className='airtable-embed'
						src='https://airtable.com/embed/shrRhs7CEw2dOmmWf?backgroundColor=gray&viewControls=on'
						frameBorder='0'
						width='100%'
						height='533'
						style={{
							background: 'transparent',
							border: '1px solid #ccc',
						}}
					></iframe>
					<CountryCarousel
						countries={topCountries}
						isMobile={isMobile}
					/>
				</section>
				<section>
					<H2 id='top-attractions'>{liveStatusHeading}</H2>
					<Markdown source={liveStatusContent} />
					<ShareBar
						tweet={`The world is reopening and it's time to plan your first post-COVID vacation. Check out this interactive Global Reopening Tracker  🗺️ #headout #worldisreopening #travelagain`}
						facebookQuote={`The world is reopening and it's time to plan your first post-COVID vacation.`}
						facebookHashtag={`#headout`}
						shareUrl={pageUrl}
						embedCode={`<div><iframe title='top-attractions-tracker-table' src='${getBaseUrl()}/attractions-tracker-table${
							isMobile ? '?mobile=1' : ''
						}' frameBorder='0' width='100%' height='533'></iframe><a href="${pageUrl}" style="display: block;margin-top: 16px;font-size: 12px;line-height: 19px;color: #666666;">Data compiled by <span style="color: #8000ff;">Headout</span></a></div>`}
					/>
					<iframe
						title='airtable-embed'
						className='airtable-embed'
						src={
							isMobile
								? ATTRACTION_TRACKER_AIRTABLE_LINK.MOBILE
								: ATTRACTION_TRACKER_AIRTABLE_LINK.DESKTOP
						}
						frameBorder='0'
						width='100%'
						height='533'
					/>
				</section>
				<section>
					<H2 id='travel-recommendations'>
						{internationalTravelRecommendationsHeading}
					</H2>
					<Markdown
						source={internationalTravelRecommendationsContent}
					/>
					<GlobalMap allCountries={covidRestrictionsData} />
				</section>
				<section>
					<H2 id='post-covid-essentials'>{postCovidHeading}</H2>
					<Markdown source={postCovidContent} />
					{accordions.map((item: any, index: any) => {
						return (
							<Accordion
								key={index}
								heading={item.heading.slice(
									7,
									item.heading.length,
								)}
							>
								<Markdown source={item.body} />
							</Accordion>
						);
					})}
				</section>
				<section>
					<H2 id='domestic-travel'>{domesticTravelHeading}</H2>
					<Markdown source={domesticTravelContent} />
					<FilterWrapper>
						<Select
							color='teal'
							isSearchable={false}
							options={[
								...attractionData.countries.map(
									(country: any) => ({
										label: country,
										value: country,
									}),
								),
								{ label: 'All', value: 'All' },
							]}
							size={2}
							// @ts-expect-error TS(7006): Parameter 'selected' implicitly has an 'any' type.
							handleChange={selected => {
								setFilter({
									country: selected,
									category: { label: 'All', value: 'All' },
								});
							}}
							value={filter.country}
							iconSrc={chevronDown}
						/>
						<Select
							color='teal'
							isSearchable={false}
							options={[
								...categories.map(category => ({
									label: category,
									value: category,
								})),
								{ label: 'All', value: 'All' },
							]}
							size={2}
							// @ts-expect-error TS(7006): Parameter 'selected' implicitly has an 'any' type.
							handleChange={selected => {
								setFilter({
									country: filter.country,
									category: selected,
								});
							}}
							value={filter.category}
							iconSrc={chevronDown}
						/>
						<LinkCTA
							text={`Explore ${filter.country.label}`}
							href={`/post-covid19-travelling-to-${filter.country.label
								.split(' ')
								.join('-')
								.toLowerCase()}`}
						/>
					</FilterWrapper>
					<br />
					<Tabs>
						{attractions.open.length !== 0 ? (
							<TabPane name='Open'>
								<AttractionCards
									isMobile={isMobile}
									attractions={attractions.open}
								/>
							</TabPane>
						) : null}
						{attractions.reopening.length !== 0 ? (
							<TabPane name='Reopening Soon'>
								<AttractionCards
									isMobile={isMobile}
									attractions={attractions.reopening}
								/>
							</TabPane>
						) : null}
						{attractions.closed.length !== 0 ? (
							<TabPane name='Closed'>
								<AttractionCards
									isMobile={isMobile}
									attractions={attractions.closed}
								/>
							</TabPane>
						) : null}
					</Tabs>
				</section>
				<section>
					<ShareButtons
						tweet={`The world is reopening and it's time to plan your first post-COVID vacation. Check out this interactive Global Reopening Tracker  🗺️ #headout #worldisreopening #travelagain`}
						facebookQuote={`The world is reopening and it's time to plan your first post-COVID vacation.`}
						facebookHashtag={`#headout`}
						type='regular'
						url={pageUrl}
					/>
				</section>
				<section>
					<H2 id='more-reads'>More Reads</H2>
					<MoreReadsCarousel
						cards={COVID_PAGES_MORE_READS}
						isMobile={isMobile}
					/>
				</section>
				{showMobileWarning ? (
					<MobileDisclaimerPopup>
						View on desktop for a better experience
						<span
							onClick={() => {
								setShowWarning(false);
							}}
						>
							{CLOSE}
						</span>
					</MobileDisclaimerPopup>
				) : null}
			</ContentWrapper>
			<hr
				css={`
					border-color: #c4c4c4;
				`}
			/>
		</>
	);
};

InternationalPage.getInitialProps = async () => {
	const AIRTABLE_API_KEY = process.env.NEXT_PUBLIC_AIRTABLE_API_KEY || '';
	const dataUrls = [
		'/International/rechdVPIPK1ziatIt',
		'/International/recpkF7X0oZgE9HFq',
		'/Country%20Table?sort%5B0%5D%5Bfield%5D=Rank&sort%5B0%5D%5Bdirection%5D=desc',
	].map(url => `${AIRTABLE_BASE_LINK}${url}`);

	const [
		{ fields: internationalData },
		{ fields: internationalPageHeadings },
		{ records: countryData },
	] = await Promise.all(
		dataUrls.map(url =>
			fetch(url, {
				headers: { Authorization: `Bearer ${AIRTABLE_API_KEY}` },
			}).then(r => r.json()),
		),
	);

	let topCountries = countryData.map((country: any) => ({
		name: country.fields.Country,
		flagImage: country.fields.Flags ? country.fields.Flags[0] : null,
	}));
	topCountries = topCountries.slice(0, 30);

	const attractionDataUrl = encodeURI(
		`https://api.airtable.com/v0/appCiV6q7KyN8meXg/POI Table?filterByFormula=OR(${topCountries.map(
			(country: any) => {
				return `Country="${country.name}"`;
			},
		)})`,
	);

	// @ts-expect-error TS(7034): Variable 'allCountries' implicitly has type 'any[]... Remove this comment to see the full error message
	let allCountries = [];
	// @ts-expect-error TS(7023): 'fetchRestrictionsRecords' implicitly has return t... Remove this comment to see the full error message
	const fetchRestrictionsRecords = async (offset = null) => {
		const response = await fetch(
			`https://api.airtable.com/v0/appCiV6q7KyN8meXg/tbl5C8Pqzu6oOMS9y?fields%5B%5D=Country&fields%5B%5D=ISO3&fields%5B%5D=Travel+Restrictions&fields%5B%5D=Who+can+enter&fields%5B%5D=Quarantine+Rule+Details&fields%5B%5D=Health+Check+Up+on+Arrival&fields%5B%5D=Free+Text+Content&fields%5B%5D=Covid+19+negative+certificate&fields%5B%5D=New+Forms%2FDocuments+Required&fields%5B%5D=Travel+Health+Insurance&fields%5B%5D=Download+Apps&fields%5B%5D=Quarantine+Restrictions&fields%5B%5D=Tourist+Attractions&fields%5B%5D=Public+Transport&fields%5B%5D=Dining+and+Bars&fields%5B%5D=Land+Borders&view=Travel+Restrictions+Master+-+DNT${
				offset ? `&offset=${offset}` : ''
			}`,
			{
				headers: {
					Authorization: `Bearer keyVxWBHqS7PO79vb`,
				},
			},
		).then(r => r.json());
		// @ts-expect-error TS(7005): Variable 'allCountries' implicitly has an 'any[]' ... Remove this comment to see the full error message
		allCountries = [...allCountries, ...response.records];
		if (response.offset) {
			return fetchRestrictionsRecords(response.offset);
		}
	};
	await fetchRestrictionsRecords();

	// @ts-expect-error TS(7005): Variable 'allCountries' implicitly has an 'any[]' ... Remove this comment to see the full error message
	const finalCountryData = allCountries.reduce((acc, { fields }) => {
		return [
			...acc,
			{
				name: fields['Country'] ? fields['Country'].trim() : '',
				status: fields['Travel Restrictions']
					? fields['Travel Restrictions'].trim()
					: '',
				iso3: fields['ISO3'] ? fields['ISO3'].trim() : '',
				whoCanEnter: fields['Who can enter']
					? fields['Who can enter'].trim()
					: '',
				quarantineRules: fields['Quarantine Rule Details']
					? fields['Quarantine Rule Details'].trim()
					: '',
				healthCheckUp: fields['Health Check Up on Arrival']
					? fields['Health Check Up on Arrival'].trim()
					: '',
				freeTextContent: fields['Free Text Content']
					? fields['Free Text Content'].trim()
					: '',
				covidCertificate: fields['Covid 19 negative certificate']
					? fields['Covid 19 negative certificate'].trim()
					: '',
				documents: fields['New Forms/Documents Required']
					? fields['New Forms/Documents Required'].trim()
					: '',
				travelInsurance: fields['Travel Health Insurance']
					? fields['Travel Health Insurance'].trim()
					: '',
				downloadApps: fields['Download Apps']
					? fields['Download Apps'].trim()
					: '',
				quarantineRestrictions: fields['Quarantine Restrictions']
					? fields['Quarantine Restrictions'].trim()
					: '',
				attractions: fields['Tourist Attractions']
					? fields['Tourist Attractions'].trim()
					: '',
				publicTransport: fields['Public Transport']
					? fields['Public Transport'].trim()
					: '',
				dining: fields['Dining and Bars']
					? fields['Dining and Bars'].trim()
					: '',
				landBorders: fields['Land Borders']
					? fields['Land Borders'].trim()
					: '',
			},
		];
	}, []);

	// @ts-expect-error TS(7034): Variable 'attractions' implicitly has type 'any[]'... Remove this comment to see the full error message
	let attractions = [];
	// @ts-expect-error TS(7023): 'fetchRecords' implicitly has return type 'any' be... Remove this comment to see the full error message
	const fetchRecords = async (offset = null) => {
		const response: any = await fetch(
			`${attractionDataUrl}&sort%5B0%5D%5Bfield%5D=Tripadvisor+Reviews&sort%5B0%5D%5Bdirection%5D=desc${
				offset ? `&offset=${offset}` : ``
			}`,
			{
				headers: {
					Authorization: `Bearer ${AIRTABLE_API_KEY}`,
				},
			},
		).then(r => r.json());
		// @ts-expect-error TS(7005): Variable 'attractions' implicitly has an 'any[]' t... Remove this comment to see the full error message
		attractions = [...attractions, ...response.records];
		if (response.offset) {
			return fetchRecords(response.offset);
		}
	};
	await fetchRecords();

	// @ts-expect-error TS(7005): Variable 'attractions' implicitly has an 'any[]' t... Remove this comment to see the full error message
	attractions = attractions.filter(x => x.fields);

	const countries = attractions.map(item => {
		return item.fields['Country Name'];
	});

	const attractionData = {
		countries: Array.from(new Set(countries)).sort(),
		attractions: {
			open: attractions.filter(item => {
				if (item.fields?.Status === 'Open') return true;
			}),
			reopening: attractions.filter(item => {
				if (item.fields?.Status === 'Reopening Soon') return true;
			}),
			closed: attractions.filter(item => {
				if (item.fields?.Status === 'Closed') return true;
			}),
		},
		virtualTours: attractions.filter(item => {
			if (item.fields['Virtual Tour Link']) return true;
		}),
		moreReads: attractions.filter(item => {
			if (
				(item.fields['More Read Heading'] ||
					item.fields['More Read Description']) &&
				item.fields['More Read Link']
			)
				return true;
		}),
	};

	// @ts-expect-error TS(2769): No overload matches this call.
	const accordions = Object.keys(internationalData).reduce((acc, key) => {
		if (key.includes('Toggle'))
			return [...acc, { heading: key, body: internationalData[key] }];
		return acc;
	}, []);

	const pageData: pageDataType = {
		topCountries,
		// @ts-expect-error TS(2322): Type 'string' is not assignable to type '{ heading... Remove this comment to see the full error message
		accordions: accordions,
		metaDescription: internationalData['Meta Description'],
		seoTitle: internationalData['SEO Title'],
		bannerImage: internationalData['ProductBanner Image'][0].url,
		mobileBannerImage:
			internationalData['Mobile ProductBanner Image'][0].url,
		bannerIntroduction: internationalData['ProductBanner Introduction'],
		internationalTravelContent: internationalData['International Travel'],
		internationalTravelHeading:
			internationalPageHeadings['International Travel'],
		topInternationalContent:
			internationalData['Top International Tourist Destinations'],
		topInternationalHeading:
			internationalPageHeadings['Top International Tourist Destinations'],
		mainHeading: internationalData['H1'],
		liveStatusHeading:
			internationalPageHeadings[
				'Live Status: Major Attractions Reopening Around the World'
			],
		liveStatusContent:
			internationalData[
				'Live Status: Major Attractions Reopening Around the World'
			],
		internationalTravelRecommendationsContent:
			internationalData['International Travel Recommendations'],
		internationalTravelRecommendationsHeading:
			internationalPageHeadings['International Travel Recommendations'],
		postCovidContent: internationalData['Post COVID Travel Essentials'],
		postCovidHeading:
			internationalPageHeadings['Post COVID Travel Essentials'],
		domesticTravelContent: internationalData['Domestic Travel'],
		domesticTravelHeading: internationalPageHeadings['Domestic Travel'],
	};
	return {
		pageData,
		attractionData,
		covidRestrictionsData: finalCountryData,
	};
};

export default InternationalPage;
