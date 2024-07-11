import React from 'react';

import Conditional from 'Components/common/conditional';
import ShareBar from 'Components/common/covid19Travel/shareBar';
import ShareButtons from 'Components/common/covid19Travel/shareButtons';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LP from 'Components/common/localizedTags/localizedParagraph';

import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import { ATTRACTION_TRACKER_AIRTABLE_LINK } from 'Constants/constants';
import { strings } from 'Constants/strings';

import Header, { HeaderDropdown, HeaderLink } from './covid19Travel/header';

const AttractionTrackerPage = ({
	isMobile,
	metaDescription,
	seoTitle,
	mainHeading,
}: any) => {
	const getContentSection = () =>
		Object.entries(strings.ATTRACTION_TRACKER_PAGE.CONTENT).map(
			([key, value]) => (
				<LP key={key} className='section'>
					{value as string}
				</LP>
			),
		);
	const pageUrl = `${getBaseUrl()}/post-covid-19-tourist-attractions-reopening/`;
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
					content='Post COVID 19 Status: 800+ Tourist Attractions in the World'
				/>
				<meta
					property='og:description'
					content='Check out the live status of top 800 tourist attractions and how they are changing to welcome visitors again in the post-COVID world. [500+ are opening in next 30 days]'
				/>
				<meta
					property='og:image'
					content='https://cdn-imgix-open.headout.com/Post+Covid+19+Travel/Attraction+Tracker+Facebook.jpg'
				/>
				<meta property='og:url' content={pageUrl} />
				<meta
					name='twitter:title'
					content='Post COVID 19 Status: 800+ Tourist Attractions in the World'
				/>
				<meta
					name='twitter:description'
					content='Check out the live status of top 800 tourist attractions and how they are changing to welcome visitors again in the post-COVID world. [500+ are opening in next 30 days]'
				/>
				<meta
					name='twitter:image'
					content='https://cdn-imgix-open.headout.com/Post+Covid+19+Travel/Attraction+Tracker+Facebook.jpg'
				/>
				<meta name='twitter:card' content='summary_large_image' />
			</HelmetUtilities>
			<Header isMobile={isMobile}>
				<HeaderDropdown
					isMobile={isMobile}
					name='Covid 19 Travel'
					links={[
						{
							text: 'Countries Reopening',
							href: '/global-travel-reopening-tracker',
						},
						{
							text: 'Travel Restrictions',
							href: '/covid-travel-restrictions',
						},
						{
							text: 'Travel Recommendations',
							href: '/global-travel-reopening-tracker/#travel-recommendations',
						},
						{
							text: 'Domestic Travel',
							href: '/global-travel-reopening-tracker/#domestic-travel',
						},
						{
							text: 'Covid Travel Essentials',
							href: '/global-travel-reopening-tracker/#post-covid-essentials',
						},
					]}
				/>
				<HeaderLink text='Visit Headout' href='/' />
			</Header>
			<ShareButtons
				tweet={`Ready to travel again? Here's what's welcoming tourists and what's not (yet) #headout #worldisreopening #travelagain`}
				facebookQuote={`Ready to travel again? Here's what's welcoming tourists and what's not (yet).`}
				facebookHashtag={`#headout`}
				type='side'
				url={pageUrl}
				bottom={60}
			/>
			<div className='attraction-page-tracker'>
				<div className='content-container'>
					<LH1 className='heading'>{mainHeading}</LH1>
					<div className='live-container'>
						<div className='live-circle-outer'>
							<div className='live-circle-inner' />
						</div>
						<span className='live-text'>
							{strings.ATTRACTION_TRACKER_PAGE.LIVE}
						</span>
					</div>
					<section className='section-container'>
						{getContentSection()}
					</section>
				</div>
				<div className='embeded-tracker'>
					<div className='tracker-container'>
						<div className='iframe-container'>
							<ShareBar
								tweet={`Ready to travel again? Here's what's welcoming tourists and what's not (yet) #headout #worldisreopening #travelagain`}
								facebookQuote={`Ready to travel again? Here's what's welcoming tourists and what's not (yet).`}
								facebookHashtag={`#headout`}
								shareUrl={pageUrl}
								embedCode={`<div><iframe title='top-attractions-tracker-table' src='${getBaseUrl()}/attractions-tracker-table${
									isMobile ? '?mobile=1' : ''
								}' frameBorder='0' width='100%' height='533' /><a href="${pageUrl}" style="display: block;margin-top: 16px;font-size: 12px;line-height: 19px;color: #666666;">Data compiled by <span style="color: #8000ff;">Headout</span></a></div>`}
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
								// @ts-expect-error TS(2322): Type '{ title: string; className: string; src: str... Remove this comment to see the full error message
								onmousewheel=''
								width='100%'
								height='533'
							/>

							<Conditional if={!PlatformUtils.isDesktop()}>
								<a
									target='_blank'
									rel='nofollow noreferrer noopener'
									className='new-tab'
									href={
										ATTRACTION_TRACKER_AIRTABLE_LINK.MOBILE
									}
								>
									{
										strings.ATTRACTION_TRACKER_PAGE
											.OPEN_IN_NEW_TAB
									}
								</a>
							</Conditional>
						</div>
					</div>
					<ShareButtons
						tweet={`Ready to travel again? Here's what's welcoming tourists and what's not (yet) #headout #worldisreopening #travelagain`}
						facebookQuote={`Ready to travel again? Here's what's welcoming tourists and what's not (yet).`}
						facebookHashtag={`#headout`}
						type='regular'
						url={pageUrl}
					/>
				</div>
			</div>
			<hr
				css={`
					border-color: #c4c4c4;
				`}
			/>
		</>
	);
};

export default AttractionTrackerPage;
