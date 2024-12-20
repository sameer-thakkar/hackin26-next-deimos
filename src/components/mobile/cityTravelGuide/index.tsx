import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

// eslint-disable-next-line import/namespace
import { Text } from '@headout/eevee';

import Footer from 'Containers/common/footer';

import BlogCard from 'Components/common/blogCard';
import BlogGuideCard from 'Components/common/blogGuideCard';
import {
	MobileBlogsContainer,
	SectionHeading,
} from 'Components/common/blogsSection/styles';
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
	BLOG_POSTS_TYPE,
	CITY_BLOGS_DATA,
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
import ReelsSection from '../reelsSection';

import { travelGuideStyles } from './styles';
import type { TProps } from './types';

const TravelGuidePage = ({
	slices,
	lfcSuffixOverride,
	cityDisplayName,
	wrapInFAQSchema,
	cityCode,
	paramLang,
	nearByCityCodes,
	showM3CityPage = false,
}: TProps) => {
	const citiesMap = useSelector((state: any) => getCitiesMap(state));
	const styles = travelGuideStyles();
	const contentStartRef = useRef<HTMLDivElement | null>(null);
	const [transparentBar, setTransparentBar] = useState(true);
	const router = useRouter();
	const isUserLoggedIn = useSelector((state: any) => Boolean(getUser(state)));
	const blogData = CITY_BLOGS_DATA[cityCode?.toUpperCase()]
		.slice(0, 4)
		.map((obj, index) => {
			return {
				title: obj.title,
				summary: obj.subText,
				imageUrl: obj.image.url,
				type:
					index === 0
						? BLOG_POSTS_TYPE.CITY_GUIDE
						: BLOG_POSTS_TYPE.CITY[3],
				url: obj.url,
			};
		});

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
					{strings.formatString(
						strings.YOUR_TRAVEL_GUIDE_FOR_CITY,
						cityDisplayName,
					)}
				</Text>
				<ItinerariesBlogSection cityCode={cityCode} />
			</div>
			<Conditional if={blogData.length >= 3}>
				<>
					<SectionHeading className='section-heading blogs-section-heading'>
						{strings.TIPS_TRICKS_AND_MORE}
					</SectionHeading>
					<MobileBlogsContainer className='revamped-blogs-grid'>
						{blogData.map((post, index) =>
							index === 0 ? (
								<BlogGuideCard
									key={index}
									post={post}
									blogPageType={PAGE_TYPE.CITY}
									city={cityDisplayName}
									rank={index}
									variant={'light'}
								/>
							) : (
								<BlogCard
									blogPageType={PAGE_TYPE.CITY}
									key={post.title}
									post={post}
									rank={index}
								/>
							),
						)}
					</MobileBlogsContainer>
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
						strings.CITY_UNWRAPPED_TRAVEL_GUIDE,
						cityDisplayName,
					)}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.CITY_LONG_VIDEO_SECTION,
					)}
				/>
			</div>
			<Conditional if={showM3CityPage}>
				<ReelsSection showBackgroundGradient />
			</Conditional>

			<Conditional if={!isUserLoggedIn}>
				<EmailSubscriptionBanner index={0} />
			</Conditional>
			<ReviewSection
				city={cityCode}
				heading={strings.REVIEW_SECTION.HEADING}
			/>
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
