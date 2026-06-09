import React from 'react';
import dynamic from 'next/dynamic';
import {
	getCitiesMap as getZCitiesMap,
	getCityByCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import {
	StyledCityCategoryAdditionalContentSectionsWrapper,
	thingsToDoSectionOverrideStylesRecipe,
} from 'Containers/common/cityCategoryPage/cityCategoryAdditionalContentSections/styles';
import type { TCityCategoryAdditionalSectionProps } from 'Containers/common/cityCategoryPage/interface';

import Conditional from 'Components/common/conditional';
import HowHOWorksCarouselSlice from 'Components/common/howHOWorksCarouselSlice';
import LazyComponent from 'Components/common/lazyComponent';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import RenderOneOf from 'Components/common/renderOneOf';
import { SpaceBlock } from 'Components/common/spaceBlock';
import ThingsToDoSection from 'Components/common/thingsToDoSection';

import { useAppSelector } from 'Hooks/useAppSelector';
import { isBlogSupportedLang } from 'Utils/gen';
import {
	getBlogsByCategoryId,
	getBlogsBySubCategoryId,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

const BlogsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "blogsSection" */ 'Components/common/blogsSection'
		),
);
const HorizontalCityCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: "HorizontalCityCardList" */ 'Components/mobile/horizontalCityCardList'
		),
);
const NearByCitiesCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "nearByCitiesCarousel" */ 'Components/desktop/nearByCitiesCarousel'
		),
);
const Blocks = dynamic(
	() =>
		import(
			/* webpackChunkName: "Blocks" */ 'Components/common/longformBlocks'
		),
);
const AppDownloadSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "downloadAppSection" */ 'Components/common/downloadAppSection'
		),
);
const MobWhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: "MobWhyHeadoutStrip" */ 'Components/mobile/whyHeadoutStrip'
		),
);
const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "reviewSection" */ 'Components/common/reviewSection'
		),
);

const CityCategoryAdditionalContentSections = ({
	cityCode,
	payloadBlocks,
	lang,
	categoryId,
	subCategoryId,
	pageType,
	isDesktop,
}: TCityCategoryAdditionalSectionProps) => {
	const intl = useIntlAdapter();
	const nearByCityCodes = useZStore(
		state => state.nearByCities[cityCode] || [],
	);
	const citiesMap = useZStore(getZCitiesMap);
	const city = useZStore(state => getCityByCode(state, cityCode));
	const blogPosts = useAppSelector(state => {
		if (subCategoryId) {
			return getBlogsBySubCategoryId({
				state,
				subCategoryId,
				city: cityCode,
			});
		}

		return getBlogsByCategoryId({ state, categoryId, city: cityCode });
	});

	const showNearbyCities = nearByCityCodes?.length > 0;
	const cityDisplayName = city?.displayName ?? '';
	const thingsToDoSectionOverrideStyles =
		thingsToDoSectionOverrideStylesRecipe.raw({
			noBlogs: !blogPosts?.length,
		});

	return (
		<StyledCityCategoryAdditionalContentSectionsWrapper
			$noBlogs={!blogPosts?.length}
		>
			<Conditional if={blogPosts?.length && isBlogSupportedLang(lang)}>
				<LazyComponent>
					<BlogsSection posts={blogPosts!} pageType={pageType} />
				</LazyComponent>
			</Conditional>
			<LazyComponent>
				<ThingsToDoSection
					cityDisplayName={cityDisplayName}
					categoryId={categoryId}
					cityCode={cityCode}
					lang={lang}
					isMobile={!isDesktop}
					showStarredCategories
					mwebPagePadding='16px'
					overrideStyles={{
						root: thingsToDoSectionOverrideStyles.root,
					}}
				/>
			</LazyComponent>
			<Conditional if={payloadBlocks?.length}>
				<Blocks blocks={payloadBlocks} />
			</Conditional>
			<RenderOneOf
				positionalConditions={[
					showNearbyCities && isDesktop,
					showNearbyCities && !isDesktop,
				]}
				noDefault
			>
				<LazyComponent>
					<div className='nearby-cities-carousel-wrapper'>
						<NearByCitiesCarousel />
					</div>
				</LazyComponent>
				<LazyComponent>
					<div className='nearby-cities-carousel-wrapper'>
						<LH2 className='nearby-cities-carousel-heading'>
							{intl.t('NEARBY_CITIES_TO_EXPLORE')}
						</LH2>
						<HorizontalCityCardList
							paramLang={lang}
							cityCodes={nearByCityCodes}
							citiesMap={citiesMap}
							isNearbyCities
							showViewAll
							showChevron
						/>
					</div>
				</LazyComponent>
			</RenderOneOf>
			<Conditional if={lang === 'en'}>
				<Conditional if={!isDesktop}>
					<SpaceBlock space={3} />
				</Conditional>
				<HowHOWorksCarouselSlice
					isMobile={!isDesktop}
					sectionViewedEvent={
						ANALYTICS_EVENTS.CATEGORIES_PAGE.SECTION_VIEWED
					}
				/>
			</Conditional>
			<LazyComponent>
				<div className='download-app-section-wrapper'>
					<AppDownloadSection />
				</div>
			</LazyComponent>
			<LazyComponent>
				<ReviewSection
					city={cityCode}
					lang={lang}
					isMobile={!isDesktop}
					categoryId={categoryId}
					subCategoryId={subCategoryId}
				/>
			</LazyComponent>
			<Conditional if={!isDesktop}>
				<LazyComponent>
					<MobWhyHeadoutStrip />
				</LazyComponent>
			</Conditional>
		</StyledCityCategoryAdditionalContentSectionsWrapper>
	);
};

export default CityCategoryAdditionalContentSections;
