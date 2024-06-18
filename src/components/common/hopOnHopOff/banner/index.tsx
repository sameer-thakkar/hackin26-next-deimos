import { useEffect, useState } from 'react';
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
import { truncateNumber } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getHohoDescriptors } from 'Utils/productUtils';
import { getItineraries, getProduct } from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const HopOnHopOffBanner = () => {
	const { query } = useRouter();
	const [routes, setRoutes] = useState<string[]>([]);

	const product = useSelector(state => getProduct(state, query.id));
	const { itineraries } = useSelector(
		state => getItineraries(state, query.id) ?? {},
	);
	const isMobile = !PlatformUtils.isDesktop();

	const { reviewsDetails, name, summary, microBrandsHighlight } = product;
	const { averageRating, reviewsCount, showRatings } = reviewsDetails;
	const { frequency, operatingHours, startStop } =
		getHohoDescriptors(microBrandsHighlight);

	useEffect(() => {
		const routes = Array.from(
			new DOMParser()
				.parseFromString(summary, 'text/html')
				.querySelectorAll('h3'),
		)
			.filter(routeName =>
				routeName.innerText.toLowerCase().includes('route'),
			)
			.map(routeName =>
				capitalizeFirstLetter(
					routeName.innerText.toLowerCase().replace('route', ''),
				),
			)
			.filter(routeName => !!routeName);
		setRoutes(routes);
	}, [summary]);

	const scrollToReviewSection = () => {
		const reviewSection = document.getElementById('Ratings & Reviews');

		trackEvent({
			eventName: ANALYTICS_EVENTS.RATINGS_WIDGET_CLICKED,
			[ANALYTICS_PROPERTIES.NUMBER_OF_RATINGS]: reviewsCount,
			[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
		});

		if (reviewSection) {
			window.scroll({
				top:
					reviewSection.getBoundingClientRect().top +
					(isMobile ? -80 : 133),
				behavior: 'smooth',
			});
		}
	};

	const scrollToRoutesSection = () => {
		const routesSectionTab = document.getElementById('Routes-tab-name');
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
		<Banner id='hoho-banner'>
			<BannerContentWrapper>
				<Conditional if={!isMobile}>
					<BackgroundElipse $position='left' />
				</Conditional>

				<Conditional if={averageRating && averageRating > 0}>
					<ReviewSection onClick={scrollToReviewSection}>
						<Conditional if={showRatings}>
							<StarFullSvg
								width={16}
								height={16}
								color={colors.CANDY_1}
							/>
						</Conditional>

						<span className='rating-count'>
							{averageRating.toFixed(1)}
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

				<ExperienceTitle>{name}</ExperienceTitle>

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
						<Conditional if={routes.length}>
							<div className='descriptor routes-info'>
								<MapIconSvgNew />
								<span className='content'>
									Routes: {routes.join(', ')}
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

				<BackgroundElipse $position='right' />
			</BannerContentWrapper>
		</Banner>
	);
};

export default HopOnHopOffBanner;
