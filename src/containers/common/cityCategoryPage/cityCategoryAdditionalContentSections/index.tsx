import React from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import { StyledCityCategoryAdditionalContentSectionsWrapper } from 'Containers/common/cityCategoryPage/cityCategoryAdditionalContentSections/styles';
import type { TCityCategoryAdditionalSectionProps } from 'Containers/common/cityCategoryPage/interface';

import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import RenderOneOf from 'Components/common/renderOneOf';
import ThingsToDoSection from 'Components/common/thingsToDoSection';

import { isBlogSupportedLang } from 'Utils/gen';
import {
	getBlogsByCategoryId,
	getBlogsBySubCategoryId,
	getCitiesMap,
	getCity,
	getNearByCityCodes,
} from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

const BlogsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "BlogsSection" */ 'Components/common/blogsSection'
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
			/* webpackChunkName: "NearByCitiesCarousel" */ 'Components/desktop/nearByCitiesCarousel'
		),
);
const LongFormContent = dynamic(
	() =>
		import(
			/* webpackChunkName: "LongFormContent" */ 'Components/common/longFormContent'
		),
);
const MobDownloadSection = dynamic(() =>
	import(
		/* webpackChunkName: "MobDownloadSection" */ 'Components/mobile/downloadSection'
	).then(e => e.DownloadSection),
);
const DeskDownloadSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "DeskDownloadSection" */ 'Components/desktop/downloadAppSection'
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
			/* webpackChunkName: "ReviewSection" */ 'Components/common/reviewSection'
		),
);

const CityCategoryAdditionalContentSections = ({
	cityCode,
	entityDisplayName,
	slices,
	lfcSuffixOverride,
	wrapInFAQSchema,
	lang,
	categoryId,
	subCategoryId,
	pageType,
	isDesktop,
}: TCityCategoryAdditionalSectionProps) => {
	const nearByCityCodes = useSelector(state => getNearByCityCodes(state));
	const citiesMap = useSelector(state => getCitiesMap(state));
	const city = useSelector(state => getCity(state, cityCode));
	const blogPosts = useSelector(state => {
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
	const { displayName: cityDisplayName } = city;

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
				/>
			</LazyComponent>
			<Conditional if={slices}>
				<LongFormContent
					slices={slices}
					lfcSuffixOverride={lfcSuffixOverride}
					entityDisplayName={entityDisplayName}
					wrapInFAQSchema={wrapInFAQSchema}
				/>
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
							{strings.NEARBY_CITIES_TO_EXPLORE}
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
			<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
				<LazyComponent>
					<div className='download-app-section-wrapper'>
						<DeskDownloadSection isMid={isDesktop} />
					</div>
				</LazyComponent>
				<LazyComponent>
					<div className='download-app-section-wrapper'>
						<MobDownloadSection />
					</div>
				</LazyComponent>
			</RenderOneOf>
			<Conditional if={!isDesktop}>
				<LazyComponent>
					<MobWhyHeadoutStrip />
				</LazyComponent>
			</Conditional>
			<LazyComponent>
				<ReviewSection
					city={cityCode}
					isDesktop={isDesktop}
					categoryId={categoryId}
					subCategoryId={subCategoryId}
				/>
			</LazyComponent>
		</StyledCityCategoryAdditionalContentSectionsWrapper>
	);
};

export default CityCategoryAdditionalContentSections;
