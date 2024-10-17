import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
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
import { getProductFeedSortKey } from 'Utils/productUtils';
import { getProductIdListByCityCode } from 'Utils/stateUtils';

import { fetchProductCardsByCityCode } from 'Thunks/productList';

import { ANALYTICS_EVENTS, CITY_PAGE } from 'Constants/analytics';
import {
	CITY_PAGE_APIS_INITIAL_OFFSET,
	SORT_TYPE,
	TOP_EXPERIENCES_COUNT,
} from 'Constants/constants';

import RevampedProductCardGrid from '../revampedProductCardGrid';

import { CitiesPageHeadingSection } from './styles';

type TProps = {
	cityDisplayName?: string;
	cityCode?: string;
	toursLink?: string;
	toursHref?: string;
	availableRecommendedProductIds?: number[];
	showRevampedCityPage?: boolean;
};
const TopExperiencesSection = ({
	cityDisplayName,
	cityCode = '',
	toursHref,
	availableRecommendedProductIds,
	showRevampedCityPage = false,
}: TProps) => {
	const paramKey = getProductFeedSortKey(SORT_TYPE.POPULARITY);
	const productCardIds = useSelector(
		state => getProductIdListByCityCode(state, cityCode, paramKey) || [],
	);

	const dispatch = useDispatch();
	useEffect(() => {
		if (!showRevampedCityPage || !cityCode) return;
		dispatch(
			fetchProductCardsByCityCode({
				limit: TOP_EXPERIENCES_COUNT,
				offset: CITY_PAGE_APIS_INITIAL_OFFSET,
				cityCode: cityCode,
				sortType: SORT_TYPE.POPULARITY,
			}),
		);
	}, [cityCode, dispatch, showRevampedCityPage]);

	return (
		<div className='feed-container no-padding-top'>
			<CitiesPageHeadingSection>
				<TrackScrollIntoView
					callback={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.TOP_EXPERIENCES,
					)}
				>
					<Heading className='city-page-heading-container core-section-header-container'>
						<LH2 className={'heading-text'}>
							{showRevampedCityPage
								? strings.CITY_PAGE_TOP_EXP
								: strings.formatString(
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
				productIds={
					showRevampedCityPage
						? productCardIds
						: availableRecommendedProductIds
				}
				showCityName={false}
				horizontal={true}
				parentIdentifier={createSanitisedIdentifer(
					CITY_PAGE.TOP_EXPERIENCES,
				)}
				productCardClassname={
					showRevampedCityPage ? 'product-card-v3' : ''
				}
				showUpdatedProductCard={showRevampedCityPage}
			/>
		</div>
	);
};

export default TopExperiencesSection;
