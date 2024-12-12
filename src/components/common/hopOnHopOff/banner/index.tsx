import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import {
	BackgroundElipse,
	Banner,
	BannerContentWrapper,
	DescriptorSection,
	ExperienceTitle,
	ReviewSection,
} from 'Components/common/hopOnHopOff/banner/styles';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { LocationSvg, MapIconSvgNew, MapSvg } from 'Assets/svg/product';
import { ClockMin } from 'Assets/svg/selectScreen';
import { StarFullSvg } from 'Assets/svg/star';

import { trackEvent } from 'Utils/analytics';
import { isObject, truncateNumber } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getHohoDescriptors } from 'Utils/productUtils';
import { getItineraries, getProduct } from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const HopOnHopOffBanner = ({
	showHoHoExperimentV2,
}: {
	showHoHoExperimentV2: boolean;
}) => {
	const { query } = useRouter();

	const product = useSelector(state => getProduct(state, query.id));
	const { itineraries } = useSelector(
		state => getItineraries(state, query.id) ?? {},
	);
	const isMobile = !PlatformUtils.isDesktop();

	const { reviewsDetails, name, summary, microBrandsHighlight } = product;
	const { averageRating, reviewsCount, showRatings } = reviewsDetails;
	const { frequency, operatingHours, startStop } =
		getHohoDescriptors(microBrandsHighlight);

	const routeNames = useMemo(() => {
		return (
			itineraries?.map?.(
				(itinerary: any) =>
					itinerary?.details?.routeName
						?.replace?.('Route', '')
						?.trim?.() ?? '',
			) ?? []
		);
	}, [itineraries]);

	const scrollToReviewSection = () => {
		const reviewSection = document.getElementById('Ratings & Reviews');
		const reviewsTab = document.getElementById(
			`${strings.HOHO.CONTENT_TABS.Reviews}-tab-name`,
		);

		trackEvent({
			eventName: ANALYTICS_EVENTS.RATINGS_WIDGET_CLICKED,
			[ANALYTICS_PROPERTIES.NUMBER_OF_RATINGS]: reviewsCount,
			[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
		});

		if (isMobile) {
			if (reviewSection) {
				window.scroll({
					top: reviewSection.getBoundingClientRect().top - 150,
					behavior: 'smooth',
				});
			}
		} else {
			reviewsTab?.click?.();
		}
	};

	const scrollToRoutesSection = () => {
		const routesSectionTab = document.getElementById(
			`${strings.HOHO.CONTENT_TABS.Routes}-tab-name`,
		);
		const routesSection = document.getElementById('Routes & Schedules');
		trackEvent({
			eventName: ANALYTICS_EVENTS.MICROSITE_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'View Label',
			[ANALYTICS_PROPERTIES.SECTION]: 'Header',
		});
		if (isMobile) {
			if (routesSection) {
				window.scroll({
					top:
						routesSection.getBoundingClientRect().top +
						(isMobile ? -80 : -157),
					behavior: 'smooth',
				});
			}
		} else {
			routesSectionTab?.click?.();
		}
	};

	return (
		<Banner $showHoHoExperimentV2={showHoHoExperimentV2} id='hoho-banner'>
			<BannerContentWrapper>
				<Conditional if={!isMobile}>
					<BackgroundElipse $position='left' />
				</Conditional>

				<Conditional if={averageRating && averageRating > 0}>
					<ReviewSection
						$showHoHoExperimentV2={showHoHoExperimentV2}
						onClick={scrollToReviewSection}
					>
						<Conditional if={showRatings}>
							<StarFullSvg
								width={16}
								height={16}
								color={colors.CANDY_1}
							/>
						</Conditional>

						<span className={showRatings ? 'rating-count' : 'new'}>
							{showRatings
								? averageRating.toFixed(1)
								: strings.CMN_NEW}
						</span>

						<Conditional if={showRatings}>
							<div className='review-count'>
								{'('}
								<LSpan className='underline'>
									{isMobile
										? truncateNumber(reviewsCount)
										: strings.formatString(
												strings.REVIEW_COUNT,
												truncateNumber(reviewsCount) ??
													0,
										  )}
								</LSpan>
								{')'}
							</div>
						</Conditional>
					</ReviewSection>
				</Conditional>

				<ExperienceTitle $showHoHoExperimentV2={showHoHoExperimentV2}>
					{name}
				</ExperienceTitle>

				<Conditional if={!showHoHoExperimentV2}>
					<DescriptorSection>
						<Conditional if={operatingHours || frequency}>
							<div className='descriptor time-info'>
								<ClockMin />
								<span className='content'>
									<Conditional if={operatingHours}>
										{operatingHours}{' '}
									</Conditional>
									<Conditional if={frequency}>
										| {frequency}
									</Conditional>
								</span>
							</div>
							<Conditional if={routeNames.length}>
								<div className='descriptor routes-info'>
									<MapIconSvgNew />
									<span className='content'>
										Routes: {routeNames.join(', ')}
										<Conditional if={itineraries?.length}>
											<span
												className='details'
												onClick={scrollToRoutesSection}
											>
												View details
											</span>
										</Conditional>
									</span>
								</div>
							</Conditional>
						</Conditional>
						<Conditional if={startStop}>
							<div className='descriptor time-info'>
								<MapSvg />
								<span className='content'>{startStop}</span>
							</div>
						</Conditional>
					</DescriptorSection>
				</Conditional>

				<BackgroundElipse $position='right' />
			</BannerContentWrapper>
		</Banner>
	);
};

export default HopOnHopOffBanner;
