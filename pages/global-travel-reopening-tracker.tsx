import React from 'react';
import Header, {
	HeaderDropdown,
	HeaderLink,
} from 'Components/common/covid19Travel/header';
import Tabs, { TabPane } from 'Components/common/covid19Travel/tabs';
import AttractionCards from 'Components/common/covid19Travel/attractionCards';
import Accordion from 'Components/common/covid19Travel/accordion';
import PlatformUtils from 'Utils/platformUtils';
import chevronDown from 'Static/svg/desktop/chevronDown.svg';
import {
	ContentWrapper,
	H2,
	FilterWrapper,
	Markdown,
} from 'Components/common/covid19Travel/elements';
import { DropDown as Select } from '@headout/aer';
import {
	ATTRACTION_TRACKER_AIRTABLE_LINK,
	AIRTABLE_BASE_LINK,
} from 'Constants/constants';
import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import VirtualTours from 'Components/common/covid19Travel/virtualTours';
import GlobalMap from 'Components/common/covid19Travel/globalMap';
import ShareBar from 'Components/common/covid19Travel/shareBar';
import ShareButtons from 'Components/common/covid19Travel/shareButtons';
import CountryCarousel from 'Components/common/covid19Travel/countryCarousel';
import Banner from 'Components/common/covid19Travel/banner';
import InternationalBannerContent from 'Components/common/covid19Travel/internationalBannerContent';
import LinkCTA from 'Components/common/covid19Travel/linkCta';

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
	liveStatusContent: string;
	internationalTravelRecommendationsContent: string;
	internationalTravelRecommendationsHeading: string;
	postCovidContent: string;
	postCovidHeading: string;
	domesticTravelContent: string;
	domesticTravelHeading: string;
};

const filterAttractionData = ({ attractions, filter }) => {
	return {
		open: attractions.open.filter((item) => {
			if (
				(filter.country.value === 'All' ||
					item.fields['Country Name'] === filter.country.value) &&
				(filter.category.value === 'All' ||
					item.fields.Category.includes(filter.category.value))
			)
				return true;
		}),
		reopening: attractions.reopening.filter((item) => {
			if (
				(filter.country.value === 'All' ||
					item.fields['Country Name'] === filter.country.value) &&
				(filter.category.value === 'All' ||
					item.fields.Category.includes(filter.category.value))
			)
				return true;
		}),
		closed: attractions.closed.filter((item) => {
			if (
				(filter.country.value === 'All' ||
					item.fields['Country Name'] === filter.country.value) &&
				(filter.category.value === 'All' ||
					item.fields.Category.includes(filter.category.value))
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
		liveStatusContent,
		internationalTravelRecommendationsContent,
		internationalTravelRecommendationsHeading,
		postCovidContent,
		postCovidHeading,
		domesticTravelContent,
		domesticTravelHeading,
	},
	attractionData,
	countryData,
}) => {
	const [filter, setFilter] = React.useState({
		country: { label: 'Italy', value: 'Italy' },
		category: { label: 'All', value: 'All' },
	});
	const [attractions, setAttractions] = React.useState({
		...attractionData.attractions,
	});

	React.useEffect(() => {
		setAttractions(
			filterAttractionData({
				attractions: attractionData.attractions,
				filter,
			}),
		);
	}, [setAttractions, filter, attractionData.attractions]);

	const isMobile = !PlatformUtils.isDesktop();
	const pageUrl = `${getBaseUrl()}/global-travel-reopening-tracker`;

	return (
		<>
			<HelmetUtilities
				metaDescription={metaDescription}
				isNoIndex={true}
				title={seoTitle}
				canonicalUrl={pageUrl}
			>
				<meta
					property='og:title'
					content="The world is reopening and it's time to plan your first post-COVID vacation. 
					#headout #worldisreopening #travelagain"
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
					content="The world is reopening and it's time to plan your first post-COVID vacation. Check out this interactive Global Reopening Tracker  🗺️ #headout #worldisreopening #travelagain"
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
			<Header isMobile={isMobile} isSticky={true}>
				<HeaderDropdown
					isMobile={isMobile}
					name='International Travel'
					links={[
						{
							text: 'Tourist Destinations',
							href: '#tourist-destinations',
						},
						{
							text: 'Top Attractions',
							href: '#top-attractions',
						},
						{
							text: 'Travel Recommendations',
							href: '#travel-recommendations',
						},
						{
							text: 'Post COVID Essentials',
							href: '#post-covid-essentials',
						},
					]}
				/>
				<HeaderLink text='Domestic Travel' href='#domestic-travel' />
				<HeaderLink text='Travel from Home' href='#virtual-tours' />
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
				facebookHashtags={`#headout #worldisreopening #travelagain`}
				linkedInSummary={`The world is reopening and it's time to plan your first post-COVID vacation. 
				#headout #worldisreopening #travelagain`}
				type='side'
				url={pageUrl}
				top={500}
			/>
			<ContentWrapper>
				<section>
					<div
						css={`
							font-family: Graphik;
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
						facebookHashtags={`#headout #worldisreopening #travelagain`}
						shareUrl={pageUrl}
						embedCode={`<div><iframe title='top-international-tourist-destinations-table' src='${getBaseUrl()}/top-tourist-destinations-table' frameBorder='0' width='100%' height='533' /><a href="${pageUrl}" style="display: block;margin-top: 16px;font-size: 12px;line-height: 19px;color: #666666;">Data compiled by{' '}<span style="color: #ec1943;">Headout</span></a></div>`}
					/>
					<iframe
						title='top-international-tourist-destinations-table'
						className='airtable-embed'
						src='https://airtable.com/embed/shre7qZ3jdTXcHIzq?backgroundColor=gray&viewControls=on'
						frameBorder='0'
						width='100%'
						height='533'
					/>
					<CountryCarousel
						countries={topCountries}
						isMobile={isMobile}
					/>
				</section>
				<section>
					<H2 as='h1' id='top-attractions'>
						{mainHeading}
					</H2>
					<Markdown source={liveStatusContent} />
					<ShareBar
						tweet={`The world is reopening and it's time to plan your first post-COVID vacation. Check out this interactive Global Reopening Tracker  🗺️ #headout #worldisreopening #travelagain`}
						facebookQuote={`The world is reopening and it's time to plan your first post-COVID vacation.`}
						facebookHashtags={`#headout #worldisreopening #travelagain`}
						shareUrl={pageUrl}
						embedCode={`<div><iframe title='top-attractions-tracker-table' src='${getBaseUrl()}/attractions-tracker-table${
							isMobile ? '?mobile=1' : ''
						}' frameBorder='0' width='100%' height='533' /><a href="${pageUrl}" style="display: block;margin-top: 16px;font-size: 12px;line-height: 19px;color: #666666;">Data compiled by{' '}<span style="color: #ec1943;">Headout</span></a></div>`}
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
					<GlobalMap allCountries={countryData} />
				</section>
				<section>
					<H2 id='post-covid-essentials'>{postCovidHeading}</H2>
					<Markdown source={postCovidContent} />
					{accordions.map((item, index) => {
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
								...attractionData.countries.map((country) => ({
									label: country,
									value: country,
								})),
								{ label: 'All', value: 'All' },
							]}
							size={2}
							handleChange={(selected) => {
								setFilter({
									country: selected,
									category: filter.category,
								});
							}}
							value={filter.country}
							iconSrc={chevronDown}
						/>
						<Select
							color='teal'
							isSearchable={false}
							options={[
								...attractionData.categories.map(
									(category) => ({
										label: category,
										value: category,
									}),
								),
								{ label: 'All', value: 'All' },
							]}
							size={2}
							handleChange={(selected) => {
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
					<H2 id='virtual-tours'>Virtual Travel Experiences</H2>
					<p>
						Just because we’re staying home doesn’t mean we’ve lost
						our wanderlust. Join online experiences, from
						interactive cooking classes to live stream walking
						tours, no matter where you are in the world.
					</p>
					<VirtualTours
						isMobile={isMobile}
						tours={attractionData.virtualTours}
					/>
				</section>
				<section>
					<ShareButtons
						tweet={`The world is reopening and it's time to plan your first post-COVID vacation. Check out this interactive Global Reopening Tracker  🗺️ #headout #worldisreopening #travelagain`}
						facebookQuote={`The world is reopening and it's time to plan your first post-COVID vacation.`}
						facebookHashtags={`#headout #worldisreopening #travelagain`}
						linkedInSummary={`The world is reopening and it's time to plan your first post-COVID vacation. 
				#headout #worldisreopening #travelagain`}
						type='regular'
						url={pageUrl}
					/>
				</section>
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
	].map((url) => `${AIRTABLE_BASE_LINK}${url}`);

	const [
		{ fields: internationalData },
		{ fields: internationalPageHeadings },
		{ records: countryData },
	] = await Promise.all(
		dataUrls.map((url) =>
			fetch(url, {
				headers: { Authorization: `Bearer ${AIRTABLE_API_KEY}` },
			}).then((r) => r.json()),
		),
	);

	let topCountries = countryData.map((country) => ({
		name: country.fields.Country,
		flagImage: country.fields.Flags ? country.fields.Flags[0] : null,
	}));
	topCountries = topCountries.slice(0, 30);

	let finalCountryData = countryData.reduce((acc, { fields }) => {
		return [
			...acc,
			{
				name: fields['Country'],
				status: fields['Status'],
				visa: fields['VISA information'],
				restrictions: fields['Country Restrictions'],
				govt:
					fields[
						'Easing Restrictions (Official Link - Gove. Website)'
					],
			},
		];
	}, []);

	const attractionDataUrl = encodeURI(
		`https://api.airtable.com/v0/appCiV6q7KyN8meXg/POI Table?filterByFormula=OR(${topCountries.map(
			(country) => {
				return `Country="${country.name}"`;
			},
		)})`,
	);

	let attractions = [];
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
		).then((r) => r.json());
		attractions = [...attractions, ...response.records];
		if (response.offset) {
			return fetchRecords(response.offset);
		}
	};
	await fetchRecords();

	attractions = attractions.filter((x) => x.fields);

	const { countries, categories } = attractions.reduce(
		(acc, item) => {
			return {
				countries: [...acc.countries, item.fields['Country Name']],
				categories: [...acc.categories, item.fields.Category],
			};
		},
		{
			countries: [],
			categories: [],
		},
	);

	const attractionData = {
		countries: Array.from(new Set(countries.flat()))
			.filter((x) => x)
			.sort(),
		categories: Array.from(new Set(categories.flat()))
			.filter((x) => x)
			.sort(),
		attractions: {
			open: attractions.filter((item) => {
				if (item.fields?.Status === 'Open') return true;
			}),
			reopening: attractions.filter((item) => {
				if (item.fields?.Status === 'Reopening Soon') return true;
			}),
			closed: attractions.filter((item) => {
				if (item.fields?.Status === 'Closed') return true;
			}),
		},
		virtualTours: attractions.filter((item) => {
			if (item.fields['Virtual Tour Link']) return true;
		}),
	};

	const accordions = Object.keys(internationalData).reduce((acc, key) => {
		if (key.includes('Toggle'))
			return [...acc, { heading: key, body: internationalData[key] }];
		return acc;
	}, []);

	const pageData: pageDataType = {
		topCountries,
		accordions: accordions,
		metaDescription: internationalData['Meta Description'],
		seoTitle: internationalData['SEO Title'],
		bannerImage: internationalData['Banner Image'][0].url,
		mobileBannerImage: internationalData['Mobile Banner Image'][0].url,
		bannerIntroduction: internationalData['Banner Introduction'],
		internationalTravelContent: internationalData['International Travel'],
		internationalTravelHeading:
			internationalPageHeadings['International Travel'],
		topInternationalContent:
			internationalData['Top International Tourist Destinations'],
		topInternationalHeading:
			internationalPageHeadings['Top International Tourist Destinations'],
		mainHeading: internationalData['H1'],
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
	return { pageData, attractionData, countryData: finalCountryData };
};

export default InternationalPage;
