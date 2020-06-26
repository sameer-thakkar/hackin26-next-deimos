import React from 'react';
import Header from 'Components/common/helpPage/helpPageHeader';
import HelmetUtilities from 'Utils/helmetUtils';
import { strings } from 'Constants/strings';
import LH1 from 'Components/core/common/localizedTags/localizedHeading1';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import Conditional from 'Components/core/common/conditional';
import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import { ATTRACTION_TRACKER_AIRTABLE_LINK } from 'Constants/constants';

const AttractionTrackerPage = ({
	isMobile,
	metaDescription,
	seoTitle,
	mainHeading,
}) => {
	const getContentSection = () =>
		Object.entries(strings.ATTRACTION_TRACKER_PAGE.CONTENT).map(
			([key, value]) => (
				<LP key={key} className='section'>
					{value}
				</LP>
			),
		);
	const pageUrl = `${getBaseUrl()}/post-covid-19-tourist-attractions-reopening`;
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
					content="Ready to travel again? Here's what's welcoming tourists and what's not (yet). #headout #worldisreopening #travelagain"
				/>
				<meta
					property='og:description'
					content='Check out the live status of top 800 tourist attractions and how they are changing to welcome visitors again in the post-COVID world. [500+ are opening in next 30 days]'
				/>
				<meta
					property='og:image'
					content='https://images.unsplash.com/photo-1449034446853-66c86144b0ad?ixlib=rb-1.2.1&auto=format&fit=crop&w=3450&q=80'
				/>
				<meta property='og:url' content={pageUrl} />
				<meta
					name='twitter:title'
					content="Ready to travel again? Here's what's welcoming tourists and what's not (yet) #headout #worldisreopening #travelagain"
				/>
				<meta
					name='twitter:description'
					content='Check out the live status of top 800 tourist attractions and how they are changing to welcome visitors again in the post-COVID world. [500+ are opening in next 30 days]'
				/>
				<meta
					name='twitter:image'
					content='https://images.unsplash.com/photo-1449034446853-66c86144b0ad?ixlib=rb-1.2.1&auto=format&fit=crop&w=3450&q=80'
				/>
				<meta name='twitter:card' content='summary_large_image' />
			</HelmetUtilities>
			<Header />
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
							<iframe
								title='airtable-embed'
								className='airtable-embed'
								src={
									isMobile
										? ATTRACTION_TRACKER_AIRTABLE_LINK.MOBILE
										: ATTRACTION_TRACKER_AIRTABLE_LINK.DESKTOP
								}
								frameBorder='0'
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
				</div>
			</div>
		</>
	);
};

export default AttractionTrackerPage;
