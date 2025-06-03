import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import {
	Banner,
	BannerContentWrapper,
	experienceTitleWrapperCss,
	ReviewSection,
} from 'Components/common/hopOnHopOff/banner/styles';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { ChevronBack } from 'Assets/commonSvgs';
import { Arrow } from 'Assets/svg/homePage';
import { StarFullSvg } from 'Assets/svg/star';

import { trackEvent } from 'Utils/analytics';
import { getLocalizedCount } from 'Utils/localizationUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode, getProduct } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { ChevronContainer } from '../header/styles';

const HopOnHopOffBanner = ({
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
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
								<LSpan
									className={`underline ${css({
										textStyle:
											showHopOnHopOffRevampExperiment
												? 'Semantics/UI Label/Large'
												: undefined,
									})}`}
								>
									{getLocalizedCount(reviewsCount, lang)}
								</LSpan>
								{')'}
							</div>
						</Conditional>
					</ReviewSection>
				</Conditional>

				<h1
					className={experienceTitleWrapperCss({
						showHoHoExperimentV2: showHoHoExperimentV2,
					})}
				>
					{name}
				</h1>
			</BannerContentWrapper>
		</Banner>
	);
};

export default HopOnHopOffBanner;
