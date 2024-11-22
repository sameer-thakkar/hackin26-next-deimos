import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

// eslint-disable-next-line import/namespace
import { Text } from '@headout/eevee';

import Footer from 'Containers/common/footer';

import BlogsSection from 'Components/common/blogsSection';
import Conditional from 'Components/common/conditional';
import Heading from 'Components/common/heading';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LongFormContent from 'Components/common/longFormContent';
import ReviewSection from 'Components/common/reviewSection';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { Chevron } from 'Assets/commonSvgs';

import { trackSectionViews } from 'Utils/analytics';
import { getCitiesMap, getUser } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, CITY_PAGE } from 'Constants/analytics';
import {
	CITY_PAGE_CONTENT_START_ID,
	CITY_TRAVEL_GUIDE_BG_BANNER_URLS,
	CITY_TRAVEL_GUIDE_VIDEO,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import EmailSubscriptionBanner from '../emailSubscriptionBanner';
import HorizontalCityCardList from '../horizontalCityCardList';
import ItinerariesBlogSection from '../itinerariesBlogSection';
import MustDoThingsVideo from '../mustDoThingsVideo';

import { travelGuideStyles } from './styles';
import { TProps } from './types';

const TravelGuidePage = ({
	slices,
	lfcSuffixOverride,
	cityDisplayName,
	wrapInFAQSchema,
	cityCode,
	paramLang,
	nearByCityCodes,
	blogPosts,
}: TProps) => {
	const citiesMap = useSelector((state: any) => getCitiesMap(state));
	const styles = travelGuideStyles();
	const contentStartRef = useRef<HTMLDivElement | null>(null);
	const [transparentBar, setTransparentBar] = useState(true);
	const router = useRouter();
	const isUserLoggedIn = useSelector((state: any) => Boolean(getUser(state)));

	useEffect(() => {
		if (!contentStartRef.current) return;

		setTransparentBar(true);
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setTransparentBar(true);
				} else {
					const eleY = entry.boundingClientRect.y;
					const windowHeight = window.innerHeight;

					setTransparentBar(eleY === 0 || eleY > windowHeight);
				}
			},
			{
				rootMargin: '-30px 0px 0px 0px',
			},
		);

		observer.observe(contentStartRef.current);
		return () => {
			observer.disconnect();
		};
	}, []);

	return (
		<div className={styles.container}>
			<div
				className={
					styles.header + (transparentBar ? ' transparent' : '')
				}
			>
				<button onClick={() => router.back()}>
					<Chevron orientation='left' />
				</button>
			</div>
			<div ref={contentStartRef} id={CITY_PAGE_CONTENT_START_ID} />
			<div
				className={styles.contentPageBanner}
				style={{
					backgroundImage: `url(${
						CITY_TRAVEL_GUIDE_BG_BANNER_URLS[
							cityCode?.toUpperCase() || 'DUBAI'
						]
					})`,
				}}
			>
				<Text
					as='h2'
					className={styles.title}
					marginBottom={'28px'}
					marginLeft={'space.16'}
					marginTop={'space.8'}
				>
					{strings.YOUR_TRAVEL_GUIDE_FOR_DUBAI}
				</Text>
				<ItinerariesBlogSection cityCode={cityCode} />
			</div>
			<Conditional if={blogPosts.length >= 3}>
				<>
					<BlogsSection
						city={cityDisplayName}
						pageType={PAGE_TYPE.CITY}
						posts={blogPosts}
						tofuVariant={true}
					/>
				</>
			</Conditional>
			<div className='mt-3'>
				<MustDoThingsVideo
					videoUrl={
						CITY_TRAVEL_GUIDE_VIDEO[cityCode?.toUpperCase()]
							?.videoUrl
					}
					fallbackImageUrl={
						CITY_TRAVEL_GUIDE_VIDEO[cityCode?.toUpperCase()]
							?.thumbnailUrl
					}
					duration={
						CITY_TRAVEL_GUIDE_VIDEO[cityCode?.toUpperCase()]
							?.durationLabel
					}
					title={strings.formatString(
						strings.DETAILED_DUBAI_ITINERARY,
						cityDisplayName,
					)}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.CITY_LONG_VIDEO_SECTION,
					)}
				/>
			</div>
			<Conditional if={!isUserLoggedIn}>
				<EmailSubscriptionBanner index={0} />
			</Conditional>
			<ReviewSection city={cityCode} heading='Guest reviews' />
			<div className={'feed-container margin-bottom nearby-container'}>
				<TrackScrollIntoView
					callback={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.NEARBY_CITIES,
					)}
				>
					<Heading className='feed-elements-heading core-section-header-container'>
						<LH2 className={'heading-text'}>
							{strings.NEARBY_CITIES_TO_EXPLORE}
						</LH2>
					</Heading>
				</TrackScrollIntoView>
				<HorizontalCityCardList
					paramLang={paramLang}
					cityCodes={nearByCityCodes}
					citiesMap={citiesMap}
					// @ts-expect-error TS(2322): Type '{ paramLang: any; cityCodes: any; citiesMap:... Remove this comment to see the full error message
					imageInView={4}
					showViewAll={true}
					showChevron={true}
					isNearbyCities
				/>
			</div>

			<Conditional if={slices}>
				<LongFormContent
					slices={slices}
					lfcSuffixOverride={lfcSuffixOverride ?? ''}
					entityDisplayName={cityDisplayName}
					wrapInFAQSchema={wrapInFAQSchema}
				/>
			</Conditional>
			<Footer />
		</div>
	);
};

export default TravelGuidePage;
