import { useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { shallow } from 'zustand/shallow';
import { getCitiesMap, getCurrentCityCode } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import { ProductCardGroupProvider } from '@headout/espeon/components/ProductCard';

import withCookies from 'HOC/withCookies';

import { BannerWrapper } from 'Containers/mobile/cityPage/components/bannerWrapper';
import { CityPageSection } from 'Containers/mobile/cityPage/components/cityPageSection';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import HowHOWorksCarouselSlice from 'Components/common/howHOWorksCarouselSlice';
import LazyComponent from 'Components/common/lazyComponent';
import { SpaceBlock } from 'Components/common/spaceBlock';
import { RecentlyViewedSection } from 'Components/mobile/recentlyViewedSection';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { trackPageView, trackSectionViews } from 'Utils/analytics';
import { getGlobalPageUrlAsPath } from 'Utils/cityUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { changePage } from 'Actions/page';
import { updateUserAttributes } from 'Actions/user';

import { ANALYTICS_EVENTS, CITY_PAGE } from 'Constants/analytics';
import {
	CITY_PAGE_CONTENT_START_ID,
	CURRENT_PAGE_URL,
	PAGE_TYPE,
} from 'Constants/constants';

import { CITY_PAGE_PRE_LOAD_SECTION_COUNT } from './constants';
import { breadCrumbContainerStyles, cityPageWrapper } from './styles';

const DownloadAppSection = dynamic(
	/* webpackChunkName: "downloadAppSection" */
	() => import('Components/common/downloadAppSection'),
);
const WhyHeadoutStrip = dynamic(
	/* webpackChunkName: "WhyHeadoutStrip" */
	() => import('Components/mobile/whyHeadoutStrip'),
);

const sendAnalyticsEvents = (cityDisplayName: any, dispatch: any) => {
	dispatch(updateUserAttributes({ lastCityViewed: cityDisplayName }));
	trackPageView({
		pageType: PAGE_TYPE.CITY,
	});
};
export const SHOW_CONTENT_PAGE_HASH = 'showContentPage';

const recentlyViewedSectionTracking = trackSectionViews(
	ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
	CITY_PAGE.RECENTLY_VIEWED,
);

const CitiesPageElements = ({
	cityCode: pageCityCode,
	helmetFunctions,
	payloadLongFormContent,
	onMountDispatch,
	onCityChange,
}: any) => {
	const dispatch = useAppDispatch();
	const intl = useIntlAdapter();

	const currentCityCode = useZStore(getCurrentCityCode);
	const cityCode = currentCityCode || pageCityCode || '';
	const paramLang = useAppSelector(getCurrentLanguageCode) || 'en';
	const citiesMap = useZStore(getCitiesMap);
	const cityDisplayName = citiesMap?.[cityCode]?.displayName || '';

	const sectionList = useZStore(
		state =>
			state.citySections[cityCode]?.map(section => {
				return {
					type: section.type,
					id: section.id,
				};
			}) ?? [],
		shallow,
	);
	useEffect(() => {
		onMountDispatch({ cityCode, lang: paramLang });
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}, []);

	useEffect(() => {
		sendAnalyticsEvents(cityDisplayName, dispatch);
	}, [cityDisplayName]);

	useDidUpdateEffect(() => {
		onCityChange({ cityCode, lang: paramLang });
	}, [cityCode]);

	const linkTexts = [
		intl.t('BREADCRUMB_HOME'),
		intl.formatMessage('THINGS_TO_DO_IN_CITY', cityDisplayName),
	];
	const linkUrls = [
		getGlobalPageUrlAsPath({ lang: paramLang }),
		CURRENT_PAGE_URL,
	];

	const sections = useMemo(
		() =>
			sectionList?.map((section, index) => {
				return index < CITY_PAGE_PRE_LOAD_SECTION_COUNT ? (
					<CityPageSection
						key={index}
						sectionType={section.type}
						sectionId={Number(section.id)}
						pageProps={{
							payloadLongFormContent,
						}}
					/>
				) : (
					<LazyComponent key={index}>
						<CityPageSection
							key={index}
							sectionType={section.type}
							sectionId={Number(section.id)}
							pageProps={{
								payloadLongFormContent,
							}}
						/>
					</LazyComponent>
				);
			}) ?? [],
		[sectionList, cityCode, payloadLongFormContent],
	);

	const sectionsWithExperiments = useMemo(() => {
		/**
		 * Array of components to be interleaved with the main sections at specific positions.
		 *
		 * @example
		 * // Basic structure
		 * const interleavedSections = [
		 *   {
		 *     component: <SomeComponent />,
		 *     position: 2 // Insert at index 2
		 *   }
		 * ];
		 *
		 * @type {Array<{component: React.ReactElement, position: number}>}
		 */
		const interleavedSections: Array<{
			component: React.ReactElement;
			position: number;
		}> = [];

		const sortedSections = interleavedSections.sort(
			(a, b) => a.position - b.position,
		);

		let result = [...sections];

		sortedSections.reverse().forEach(({ component, position }) => {
			result.splice(position, 0, component);
		});

		return result;
	}, [sections, cityCode]);

	if (!citiesMap) return null;

	if (sections.length === 0) return null;

	return (
		<>
			<ProductCardGroupProvider>
				<HelmetUtilities {...helmetFunctions} />
				<BannerWrapper />
				<div className={cityPageWrapper}>
					<div id={CITY_PAGE_CONTENT_START_ID} />
					<RecentlyViewedSection
						onScrollIntoView={recentlyViewedSectionTracking}
						lang={paramLang}
					/>
					{sectionsWithExperiments}

					<Conditional if={paramLang === 'en'}>
						<HowHOWorksCarouselSlice
							isMobile
							sectionViewedEvent={
								ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED
							}
						/>
						<SpaceBlock space={3} />
					</Conditional>

					<div className={breadCrumbContainerStyles}>
						<BreadCrumb
							linkTexts={linkTexts}
							linkUrls={linkUrls}
							isMobile
						/>
					</div>
					<LazyComponent>
						<DownloadAppSection />
					</LazyComponent>
					<LazyComponent>
						<WhyHeadoutStrip />
					</LazyComponent>
				</div>
			</ProductCardGroupProvider>
		</>
	);
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	onMountDispatch({ cityCode, lang }: { cityCode: string; lang: string }) {
		if (cityCode) {
			ownProps?.zState?.changeCity?.({ cityCode, language: lang });
		}
		dispatch(changePage(PAGE_TYPE.CITY));
	},
	onCityChange({ cityCode, lang }: { cityCode: string; lang: string }) {
		if (cityCode) {
			ownProps?.zState?.changeCity?.({ cityCode, language: lang });
		}
	},
});

const CitiesPageWithCookies = withCookies(CitiesPageElements);

const selectCitiesPageZState = (state: TStoreState) => ({
	changeCity: state.changeCity,
});

const ConnectedCitiesPage = (ownProps: any) => {
	const zState = useZStore(selectCitiesPageZState);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch, { ...ownProps, zState }),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch, zState, ownProps],
	);
	return <CitiesPageWithCookies {...ownProps} {...dispatchProps} />;
};

export default ConnectedCitiesPage;
