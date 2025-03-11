import Link from 'next/link';

import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import Heading from 'Components/common/heading';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { ChevronRightSvg } from 'Assets/svg/collections';

import { trackSectionViews } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';

import { ANALYTICS_EVENTS, CITY_PAGE } from 'Constants/analytics';

import RevampedProductCardGrid from '../revampedProductCardGrid';

import { CitiesPageHeadingSection } from './styles';

type TProps = {
	cityDisplayName?: string;
	sectionHeading?: string;
	toursLink?: string;
	toursHref?: string;
	availableRecommendedProductIds?: number[];
	showRevampedCityPage?: boolean;
	transformProductCard?: (
		productCard: Record<string, any>,
	) => Record<string, any>;
	showProductCardBooster?: boolean;
	showProductCardDescriptors?: boolean;
};
const TopExperiencesSection = ({
	sectionHeading,
	cityDisplayName,
	toursHref,
	availableRecommendedProductIds,
	showRevampedCityPage = false,
	transformProductCard,
	showProductCardBooster = true,
	showProductCardDescriptors = true,
}: TProps) => {
	return (
		<div className='feed-container no-padding-top'>
			<CitiesPageHeadingSection>
				<TrackScrollIntoView
					callback={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						sectionHeading || CITY_PAGE.TOP_EXPERIENCES,
					)}
				>
					<Heading className='city-page-heading-container core-section-header-container'>
						<LH2 className={'heading-text'}>
							{sectionHeading ||
								strings.formatString(
									strings.CTP_CFP_TOP_EXP_IN_CITY.title,
									cityDisplayName,
								)}
						</LH2>
					</Heading>
				</TrackScrollIntoView>
				<Conditional if={!showRevampedCityPage && toursHref}>
					{toursHref && (
						<Link
							prefetch={false}
							href={toursHref}
							className='show-more'
						>
							<div className={'show-more-container-mobile'}>
								<LSpan className={'view-all-text'}>
									{strings.CMN_SEE_ALL}
								</LSpan>
								<ChevronRightSvg />
							</div>
						</Link>
					)}
				</Conditional>
			</CitiesPageHeadingSection>
			<RevampedProductCardGrid
				productIds={availableRecommendedProductIds}
				showCityName={false}
				horizontal={true}
				parentIdentifier={createSanitisedIdentifer(
					sectionHeading || CITY_PAGE.TOP_EXPERIENCES,
				)}
				productCardClassname={
					showRevampedCityPage ? 'product-card-v3' : ''
				}
				showUpdatedProductCard={showRevampedCityPage}
				transformProductCard={transformProductCard}
				showBooster={showProductCardBooster}
				showDescriptors={showProductCardDescriptors}
			/>
		</div>
	);
};

export default TopExperiencesSection;
