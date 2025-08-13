import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { StarRating } from '@headout/espeon/components/StarRating';

import Conditional from 'Components/common/conditional';
import {
	Banner,
	BannerContentWrapper,
	experienceTitleWrapperCss,
} from 'Components/common/hopOnHopOff/banner/styles';

import { Arrow } from 'Assets/svg/homePage';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode, getProduct } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { ChevronContainer } from '../header/styles';

const HopOnHopOffBanner = ({
	showHoHoExperimentV2,
	isNewDwebSelectPage,
}: {
	showHoHoExperimentV2: boolean;
	showHopOnHopOffRevampExperiment?: boolean;
	isNewDwebSelectPage?: boolean;
}) => {
	const { query, back } = useRouter();

	const product = useSelector(state => getProduct(state, query.id));
	const isMobile = !PlatformUtils.isDesktop();

	const { reviewsDetails, name } = product;
	const { averageRating, reviewsCount, showRatings } = reviewsDetails;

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

		if (isMobile || isNewDwebSelectPage) {
			if (reviewSection) {
				window.scroll({
					top:
						reviewSection.getBoundingClientRect().top -
						(isNewDwebSelectPage ? 60 : 150),
					behavior: 'smooth',
				});
			}
		} else {
			reviewsTab?.click?.();
		}
	};

	const lang = useSelector(state => getCurrentLanguageCode(state));

	if (isNewDwebSelectPage) return null;

	return (
		<Banner $showHoHoExperimentV2={showHoHoExperimentV2} id='hoho-banner'>
			<BannerContentWrapper>
				<Conditional if={isMobile}>
					<ChevronContainer
						onClick={back}
						$showHoHoExperimentV2={showHoHoExperimentV2}
						$disableStickyHeader
					>
						<Arrow />
					</ChevronContainer>
				</Conditional>
				<Conditional if={averageRating && averageRating > 0}>
					<StarRating
						onRatingCountClick={scrollToReviewSection}
						rating={averageRating}
						ratingCount={showRatings ? reviewsCount : undefined}
						size='large'
						multipleStars={false}
						lang={lang}
						showRatingLabel={!showRatings}
						ratingLabelText={strings.CMN_NEW}
					/>
				</Conditional>

				<h1 className={experienceTitleWrapperCss}>{name}</h1>
			</BannerContentWrapper>
		</Banner>
	);
};

export default HopOnHopOffBanner;
