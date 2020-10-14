import React from 'react';
import styled from 'styled-components';
import { Dropdown as Select } from '@headout/aer';
import Header, {
	HeaderDropdown,
	HeaderLink,
} from 'Components/common/covid19Travel/header';
import Tabs, { TabPane } from 'Components/common/covid19Travel/tabs';
import CityCarousel from 'Components/common/covid19Travel/cityCarousel';
import AttractionCards from 'Components/common/covid19Travel/attractionCards';
import Accordion from 'Components/common/covid19Travel/accordion';
import PlatformUtils from 'Utils/platformUtils';
import StatusText from 'Components/common/covid19Travel/statusText';
import JumpLink from 'Components/common/covid19Travel/jumpLink';
import chevronDown from 'Static/svg/desktop/chevronDown.svg';
import LineGraph from 'Components/common/covid19Travel/lineGraph';
import DoughnutGraph from 'Components/common/covid19Travel/doughnutGraph';
import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import {
	ContentWrapper,
	FilterWrapper,
	H2,
	H3,
	Markdown,
} from 'Components/common/covid19Travel/elements';
import DayToursCarousel from 'Components/common/covid19Travel/dayToursCarousel';
import VirtualTours from 'Components/common/covid19Travel/virtualTours';
import ShareButtons from 'Components/common/covid19Travel/shareButtons';
import CountryCarousel from 'Components/common/covid19Travel/countryCarousel';
import Banner from 'Components/common/covid19Travel/banner';
import CountryHeading from 'Components/common/covid19Travel/countryHeading';
import LinkCTA from 'Components/common/covid19Travel/linkCta';
import MoreReadsCarousel from 'Components/common/covid19Travel/moreReadsCarousel';
import { COVID_PAGES_MORE_READS } from 'Constants/constants';

const SubHeader = styled.div`
	height: 68px;
	width: 100%;
	border: 1px solid #dadada;
	position: sticky;
	background: white;
	margin-bottom: 32px;
	top: 0;
	z-index: 11;
	@media (max-width: 768px) {
		height: 46px;
		margin-bottom: 24px;
	}
`;

const SubHeaderInternal = styled.div`
	max-width: 1168px;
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

const SubHeaderItem = ({ to, children }) => {
	return (
		<div
			css={`
				font-family: Graphik;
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

const KeyText = styled.div`
	font-family: Avenir;
	font-size: 16px;
	line-height: 26px;
	color: #ec1943;
	margin-bottom: 24px;
`;

const StyledButton = styled.a`
	font-family: Graphik;
	padding: 0 10px;
	margin: 16px 12px 0 0;
	font-weight: 500;
	font-size: 16px;
	line-height: 24px;
	display: inline-flex;
	height: 40px;
	align-items: center;
	color: #ec1943;
	border: 1px solid #c4c4c4;
	border-radius: 2px;
	@media (max-width: 768px) {
		padding: 0;
		margin: 0 0 12px 0;
		font-weight: 500;
		font-size: 14px;
		line-height: 20px;
		height: unset;
		color: #ec1943;
		border: unset;
	}
`;

const GraphWrapper = styled.div`
	canvas {
		-moz-user-select: none;
		-webkit-user-select: none;
		-ms-user-select: none;
	}
	margin: 0 auto;
	max-width: 1000px;
	display: grid;
	grid-template-columns: calc(80% - 3.5rem) 20%;
	grid-gap: 3.5rem;
	@media (max-width: 800px) {
		grid-template-columns: unset;
		grid-template-columns: calc(75% - 1rem) 25%;
		grid-gap: 1rem;
	}
	@media (max-width: 480px) {
		grid-template-columns: unset;
		grid-template-rows: repeat(2, max-content);
	}
`;

const filterAttractionData = ({ attractions, filter }) => {
	return {
		open: attractions.open.filter(item => {
			if (
				(filter.city.value === 'All' ||
					item.fields['City Name'] === filter.city.value) &&
				(filter.category.value === 'All' ||
					item.fields.Category?.includes(filter.category.value))
			)
				return true;
		}),
		reopening: attractions.reopening.filter(item => {
			if (
				(filter.city.value === 'All' ||
					item.fields['City Name'] === filter.city.value) &&
				(filter.category.value === 'All' ||
					item.fields.Category?.includes(filter.category.value))
			)
				return true;
		}),
		closed: attractions.closed.filter(item => {
			if (
				(filter.city.value === 'All' ||
					item.fields['City Name'] === filter.city.value) &&
				(filter.category.value === 'All' ||
					item.fields.Category?.includes(filter.category.value))
			)
				return true;
		}),
	};
};

type countryDataType = {
	countryName: string;
	metaDescription: string;
	seoTitle: string;
	status: string;
	bannerImage: any[];
	defaultCity: string;
	introParagraph: string;
	safeTravelParagraph: string;
	graphData: any;
	easingRestrictionsStatus: string;
	easingRestrictionsParagraph: string;
	easingRestrictionsLink: string;
	quarantineRules: string;
	easingRestrictionsTravel: string;
	easingRestrictionsCurrentMeasures: string;
	easingRestrictionsTransportation: string;
	whereToGoParagraph: string;
	thingsToDoParagraph: string;
	newRules: string;
	awayFromCrowd: string;
	postCovidEssentials: string;
	entryParagraph: string;
	entryFlights: string;
	entryTrains: string;
	entryBuses: string;
	entryLocalTransport: string;
	accordions: { heading: string; body: string }[];
	topCountries: { name: string; flagImage: any }[];
};

const CountryPage = ({
	countryData: {
		countryName,
		metaDescription,
		seoTitle,
		status,
		bannerImage,
		defaultCity,
		introParagraph,
		safeTravelParagraph,
		graphData,
		easingRestrictionsStatus,
		easingRestrictionsParagraph,
		easingRestrictionsLink,
		quarantineRules,
		easingRestrictionsTravel,
		easingRestrictionsCurrentMeasures,
		easingRestrictionsTransportation,
		whereToGoParagraph,
		thingsToDoParagraph,
		newRules,
		awayFromCrowd,
		postCovidEssentials,
		entryParagraph,
		entryFlights,
		entryTrains,
		entryBuses,
		entryLocalTransport,
		accordions,
		topCountries,
	},
	attractionData,
	citiesData,
}) => {
	const [filter, setFilter] = React.useState({
		city: {
			label: defaultCity,
			value: defaultCity,
		},
		category: { label: 'All', value: 'All' },
	});

	const [attractions, setAttractions] = React.useState({
		...attractionData.attractions,
	});

	let categories = [];
	attractionData.attractions.open.forEach(item => {
		if (item.fields['City Name'] === filter.city.value)
			categories.push(item.fields.Category);
	});
	attractionData.attractions.closed.forEach(item => {
		if (item.fields['City Name'] === filter.city.value)
			categories.push(item.fields.Category);
	});
	attractionData.attractions.reopening.forEach(item => {
		if (item.fields['City Name'] === filter.city.value)
			categories.push(item.fields.Category);
	});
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
	const pageUrl = `${getBaseUrl()}/post-covid19-travelling-to-${countryName
		.split(' ')
		.join('-')
		.toLowerCase()}`;

	let displayCountryName = countryName;
	if (countryName === 'United Arab Emirates') {
		displayCountryName = 'UAE';
	} else if (countryName === 'United States of America') {
		displayCountryName = 'USA';
	}

	return (
		<>
			<HelmetUtilities
				metaDescription={metaDescription}
				isNoIndex={false}
				title={seoTitle}
				canonicalUrl={pageUrl}
			>
				<meta
					property='og:title'
					content={`Post COVID-19 Travel Guide to ${countryName}`}
				/>
				<meta
					property='og:description'
					content={`Find out the latest travel advisories and safety protocols in ${countryName}, and a complete Post COVID-19 travel essentials kit to help plan a safe vacation to ${countryName}.`}
				/>
				<meta property='og:image' content={bannerImage[0].url} />
				<meta property='og:url' content={pageUrl} />
				<meta
					name='twitter:title'
					content={`Post COVID-19 Travel Guide to ${countryName}`}
				/>
				<meta
					name='twitter:description'
					content={`Find out the latest travel advisories and safety protocols in ${countryName}, and a complete Post COVID-19 travel essentials kit to help plan a safe vacation to ${countryName}.`}
				/>
				<meta name='twitter:image' content={bannerImage[0].url} />
				<meta name='twitter:card' content='summary_large_image' />
			</HelmetUtilities>
			<Header isMobile={isMobile}>
				<HeaderDropdown
					isMobile={isMobile}
					name='International Travel'
					links={[
						{
							text: 'Tourist Destinations',
							href:
								'/global-travel-reopening-tracker#tourist-destinations',
						},
						{
							text: 'Top Attractions',
							href:
								'/global-travel-reopening-tracker#top-attractions',
						},
						{
							text: 'Travel Recommendations',
							href:
								'/global-travel-reopening-tracker#travel-recommendations',
						},
						{
							text: 'Post COVID Essentials',
							href:
								'/global-travel-reopening-tracker#post-covid-essentials',
						},
					]}
				/>
				<HeaderLink
					text='Travel from Home'
					href='/global-travel-reopening-tracker#virtual-tours'
				/>
			</Header>
			<Banner imageUrl={bannerImage[0].url}>
				<CountryHeading countryName={displayCountryName} />
			</Banner>
			<SubHeader>
				<SubHeaderInternal>
					<SubHeaderItem to='travel-restrictions'>
						Travel Restrictions
					</SubHeaderItem>
					<SubHeaderItem to='entry-and-exit'>
						Entry and Exit
					</SubHeaderItem>
					<SubHeaderItem to='where-to-go'>Where to Go</SubHeaderItem>
					<SubHeaderItem to='things-to-do'>
						Things to Do
					</SubHeaderItem>
					<SubHeaderItem to='post-covid-travel-essentials'>
						Post COVID Travel Essentials
					</SubHeaderItem>
					<SubHeaderItem to='virtual-tours'>{`Virtual Experiences`}</SubHeaderItem>
				</SubHeaderInternal>
			</SubHeader>
			<ShareButtons
				tweet={`Ready to travel to ${displayCountryName} again? Check out this post-COVID guide to ${displayCountryName}
#headout #worldisreopening #travelagain`}
				facebookQuote={`${displayCountryName} is welcoming tourists now and here's all about Post COVID-19 travel to ${displayCountryName}.`}
				facebookHashtag={`#headout`}
				type='side'
				url={pageUrl}
			/>
			<ContentWrapper
				css={`
					margin-top: 36px;
					section:first-child > div:first-child {
						width: 100%;
						padding: 12px 16px;
						border-radius: 2px;
						margin-bottom: 32px;
						@media (max-width: 768px) {
							margin-bottom: 16px;
							padding: 8px;
						}
					}
				`}
			>
				<section
					css={`
						margin-bottom: 48px !important;
					`}
				>
					<StatusText text={status} />
					<p>{introParagraph}</p>
				</section>
				<section>
					<H2>
						Is it safe travelling to {displayCountryName} after
						COVID-19?
					</H2>
					<p>{safeTravelParagraph}</p>
					<GraphWrapper>
						<LineGraph country={countryName} data={graphData} />
						<DoughnutGraph data={graphData} />
					</GraphWrapper>
				</section>
				<section>
					<H2 id='travel-restrictions'>
						{displayCountryName} Travel Restrictions Post COVID-19
					</H2>
					{easingRestrictionsStatus && (
						<KeyText>{easingRestrictionsStatus}</KeyText>
					)}
					<p>{easingRestrictionsParagraph}</p>
					<H3>
						What are the quarantine rules and restrictions for
						international travelers coming to {countryName}?
					</H3>
					<p>{quarantineRules}</p>
					<H3
						css={`
							@media (max-width: 768px) {
								margin-bottom: 24px;
							}
						`}
					>
						Updates on Travel Restriction in {countryName}
					</H3>
					<Tabs>
						<TabPane name='Travel'>
							<Markdown source={easingRestrictionsTravel} />
						</TabPane>
						<TabPane name='Current Measures'>
							<Markdown
								source={easingRestrictionsCurrentMeasures}
							/>
						</TabPane>
						<TabPane name='Transportation'>
							<Markdown
								source={easingRestrictionsTransportation}
							/>
						</TabPane>
					</Tabs>
					<LinkCTA
						href={easingRestrictionsLink}
						text='Find More on Government Website'
					/>
				</section>
				<section>
					<H2 id='entry-and-exit'>Entry and Exit</H2>
					<p>{entryParagraph}</p>
					<Tabs>
						<TabPane name='Flights'>
							<Markdown source={entryFlights} />
						</TabPane>
						<TabPane name='Trains'>
							<Markdown source={entryTrains} />
						</TabPane>
						<TabPane name='Buses'>
							<Markdown source={entryBuses} />
						</TabPane>
						<TabPane name='Local Transport'>
							<Markdown source={entryLocalTransport} />
						</TabPane>
					</Tabs>
				</section>
				<section>
					<H2 id='where-to-go'>
						Where to go in {displayCountryName}
					</H2>
					<p>{whereToGoParagraph}</p>
					<CityCarousel cities={citiesData} isMobile={isMobile} />
				</section>
				<section>
					<H2 id='things-to-do'>
						Things to do in {displayCountryName}
					</H2>
					<p>{thingsToDoParagraph}</p>
					<H3>
						New Rules and Reopening of Tourist Attractions in{' '}
						{countryName}
					</H3>
					<p>{newRules}</p>
					<FilterWrapper>
						<Select
							color='teal'
							isSearchable={false}
							options={[
								...attractionData.cities.map(city => ({
									label: city,
									value: city,
								})),
								{ label: 'All', value: 'All' },
							]}
							size={2}
							handleChange={selected => {
								setFilter({
									city: selected,
									category: { label: 'All', value: 'All' },
								});
							}}
							value={filter.city}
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
							handleChange={selected => {
								setFilter({
									city: filter.city,
									category: selected,
								});
							}}
							value={filter.category}
							iconSrc={chevronDown}
						/>
					</FilterWrapper>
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
					<H2>Away from the Crowd</H2>
					<p>{awayFromCrowd}</p>
					<DayToursCarousel
						tours={attractionData.dayTours}
						isMobile={isMobile}
					/>
				</section>

				<section>
					<H2 id='post-covid-travel-essentials'>
						Post COVID Travel Essentials for {displayCountryName}
					</H2>
					<p>{postCovidEssentials}</p>
					{accordions.map((item, index) => {
						return (
							<Accordion
								key={index}
								heading={item.heading.slice(
									8,
									item.heading.length - 1,
								)}
							>
								<Markdown source={item.body} />
							</Accordion>
						);
					})}
				</section>
				<H2 id='virtual-tours'>
					Virtually Experience the Best Destinations in{' '}
					{displayCountryName}{' '}
				</H2>
				<section>
					<p>
						Just because we’re staying home doesn’t mean we’ve lost
						our wanderlust. Join online experiences, from
						interactive cooking classes to livestream walking tours,
						no matter where you are in the world.
					</p>
					<VirtualTours
						isMobile={isMobile}
						tours={attractionData.virtualTours}
					/>
				</section>
				<section>
					<H2>Post COVID International Travel</H2>
					<p>
						The word is reopening again. Pockets of movement and
						travel bubbles have begun to pop up. While the cautious
						may stick to their own shores and travel domestically,
						international travel looks to be slowly recovering. In
						our extensive report linked below, you can learn about
						each country’s international travel policies, their
						current status with regards to COVID-19 numbers and the
						travel regulations in place.
					</p>
					<p>
						The report also looks at 500+ major tourist attractions
						around the world and regularly updates their opening
						dates and rules of visiting in real-time. We also take a
						close look at how COVID-19 will impact the way we make
						our travel plans - picking destinations, choosing the
						right time to visit, packing essentials and more. Click
						on a link to read more.
					</p>
					<CountryCarousel
						countries={topCountries}
						isMobile={isMobile}
					/>
					<StyledButton
						href='/global-travel-reopening-tracker#tourist-destinations'
						target='_blank'
					>
						Most popular tourists destinations
					</StyledButton>
					<StyledButton
						href='/global-travel-reopening-tracker#top-attractions'
						target='_blank'
					>
						Live Status: Top Attractions
					</StyledButton>
					<StyledButton
						href='/global-travel-reopening-tracker#travel-recommendations'
						target='_blank'
					>
						International Travel Recommendations
					</StyledButton>
					<StyledButton
						href='/global-travel-reopening-tracker#post-covid-essentials'
						target='_blank'
					>
						Post COVID Travel Essentials
					</StyledButton>
					<StyledButton
						href='/global-travel-reopening-tracker#domestic-travel'
						target='_blank'
					>
						Domestic Travel Plan
					</StyledButton>
					<StyledButton
						href='/global-travel-reopening-tracker#virtual-tours'
						target='_blank'
					>
						Virtual Travel Experiences
					</StyledButton>
				</section>
				<section>
					<ShareButtons
						tweet={`Ready to travel to France again? Check out this post-COVID guide to France
#headout #worldisreopening #travelagain`}
						facebookQuote={`France is welcoming tourists now and here's all about Post COVID-19 travel to France.`}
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
			</ContentWrapper>
			<hr
				css={`
					border-color: #c4c4c4;
				`}
			/>
		</>
	);
};

CountryPage.getInitialProps = async ({ query: { country }, res }) => {
	if (!country) {
		res.status(404);
		res.end();
	}
	const AIRTABLE_API_KEY = process.env.NEXT_PUBLIC_AIRTABLE_API_KEY || '';
	const countries = await fetch(
		'https://api.airtable.com/v0/appCiV6q7KyN8meXg/Country%20Table?sort%5B0%5D%5Bfield%5D=Rank&sort%5B0%5D%5Bdirection%5D=desc',
		{ headers: { Authorization: `Bearer ${AIRTABLE_API_KEY}` } },
	).then(r => r.json());

	let topCountries = countries.records.map(country => ({
		name: country.fields.Country,
		flagImage: country.fields.Flags ? country.fields.Flags[0] : null,
	}));
	topCountries = topCountries.splice(0, 30);

	const [{ fields }] = countries.records.filter(record => {
		if (
			record.fields.Country &&
			record.fields.Country.toLowerCase().split(' ').join('-') === country
		) {
			return true;
		}
	});

	if (fields) {
		let { records: attractions } = await fetch(
			`https://api.airtable.com/v0/appCiV6q7KyN8meXg/POI%20Table?filterByFormula=OR(Country%3D"${fields.Country}")&sort%5B0%5D%5Bfield%5D=Tripadvisor+Reviews&sort%5B0%5D%5Bdirection%5D=desc`,
			{
				headers: {
					Authorization: `Bearer ${AIRTABLE_API_KEY}`,
				},
			},
		).then(r => r.json());

		const citiesDataUrl = encodeURI(
			`https://api.airtable.com/v0/appCiV6q7KyN8meXg/City Master Table?&filterByFormula=OR(${fields[
				'Popular Cities'
			].map(city => {
				return `Name="${city}"`;
			})})`,
		);

		let { records: citiesData } = await fetch(citiesDataUrl, {
			headers: {
				Authorization: `Bearer ${AIRTABLE_API_KEY}`,
			},
		}).then(r => r.json());

		attractions = attractions.filter(x => x.fields);

		citiesData = citiesData.map(city => {
			if (!city.fields.Image) {
				const temp = attractions.filter(attraction => {
					if (attraction.fields['City Name'] === city.fields.Name)
						return true;
				});
				const Image = temp[0]?.fields.Gallery
					? temp[0].fields.Gallery[0]
					: '';
				return {
					...city,
					fields: { ...city.fields, Image: [Image] },
				};
			}
			return city;
		});

		const cities = attractions.map(item => {
			return item.fields['City Name'];
		});

		const attractionData = {
			cities: Array.from(new Set(cities)).sort(),
			dayTours: attractions.filter(item => {
				if (item.fields['Sub-Category']?.includes('Day Tour'))
					return true;
			}),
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
		};

		const accordions = Object.keys(fields).reduce((acc, key) => {
			if (key.includes('Toggle'))
				return [...acc, { heading: key, body: fields[key] }];
			return acc;
		}, []);

		const countryData: countryDataType = {
			countryName: fields['Country'],
			metaDescription: fields['Meta Description'],
			seoTitle: fields['SEO Title'],
			status: fields['Status'],
			bannerImage: fields['Banner Image'],
			defaultCity: fields['Default City'],
			introParagraph: fields['Introduction Paragraph'],
			safeTravelParagraph:
				fields['"Is it safe travelling to <country> after COVID 19?'],
			graphData: JSON.parse(fields['Covid API Graph Data']),
			easingRestrictionsStatus:
				fields['Easing Restrictions and Lockdown Measures (Status)'],
			easingRestrictionsParagraph:
				fields['Easing Restrictions (Opening Para)'],
			easingRestrictionsLink: fields['Government link'],
			quarantineRules: fields['Quarantine Rule'],
			easingRestrictionsTravel: fields['Easing Restrictions - Travel'],
			easingRestrictionsCurrentMeasures:
				fields['Easing Restrictions - Current Measures'],
			easingRestrictionsTransportation:
				fields['Easing Restrictions - Transportation'],
			whereToGoParagraph: fields['Where to go in <country>'],
			thingsToDoParagraph: fields['"Things to do in <country>'],
			newRules:
				fields[
					'New Rules and Tourist Attractions Reopening in <country name>'
				],
			awayFromCrowd: fields['"Away from the crowd'],
			postCovidEssentials:
				fields['Post COVID Travel Essentials (Opening Line)'],
			entryParagraph: fields['Entry & Exit (Intro)'],
			entryFlights: fields['Entry & Exit (Flights)'],
			entryTrains: fields['Entry & Exit (Train)'],
			entryBuses: fields['Entry & Exit (Buses)'],
			entryLocalTransport: fields['Local Transport'],
			accordions,
			topCountries,
		};

		return { countryData, attractionData, citiesData };
	}
};

export default CountryPage;
