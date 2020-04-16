import React from 'react';
import Header from 'Components/common/helpPage/helpPageHeader';
import { strings } from 'Constants/strings';
import LH1 from 'Components/core/common/localizedTags/localizedHeading1';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import Conditional from 'Components/core/common/conditional';
import PlatformUtils from 'Utils/platformUtils';
import { ATTRACTION_TRACKER_AIRTABLE_LINK } from 'Constants/constants';

const AttractionTrackerPage = () => {
	const getContentSection = () =>
		Object.entries(strings.ATTRACTION_TRACKER_PAGE.CONTENT).map(
			([key, value]) => (
				<LP key={key} className='section'>
					{value}
				</LP>
			),
		);
	return (
		<>
			<Header />
			<div className='attraction-page-tracker'>
				<div className='content-container'>
					<LH1 className='heading'>
						{strings.ATTRACTION_TRACKER_PAGE.HEADING}
					</LH1>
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
								className='airtable-embed'
								src={ATTRACTION_TRACKER_AIRTABLE_LINK}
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
									href={ATTRACTION_TRACKER_AIRTABLE_LINK}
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
