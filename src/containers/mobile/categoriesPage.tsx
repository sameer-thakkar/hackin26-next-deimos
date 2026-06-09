// @ts-nocheck
import React, { useMemo } from 'react';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCityByCode,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import DownloadAppSection from 'Components/common/downloadAppSection';
import HowHOWorksCarouselSlice from 'Components/common/howHOWorksCarouselSlice';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TopAttractionSection from 'Components/mobile/topAttractionSection';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackSectionViews } from 'Utils/analytics';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/categoryUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getCategoryIconUrl } from 'Utils/imageUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { GLOBAL_CITY_CODE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CityCollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;
`;

const SpaceBlock = styled.div`
	width: 100vw;
	height: 0.5rem;
`;

export const CategoryBlock = styled.div`
	width: calc(50vw - 2rem);
	height: 2.75rem;
	display: flex;
	align-items: center;
	justify-content: flex-start;
	border: 1px solid ${colors.GREY['E2']};
	border-radius: 0.25rem;
	padding: 0.875rem 0.75rem;
	margin: 0.5rem;
	background: ${colors.WHITE};

	.category-icon-wrapper {
		width: 0.875rem;
		height: 0.875rem;
		margin-right: 0.5rem;
		background-color: ${colors.GREY_DS.G2};
		mask: ${({ svgUrl }) => `url("${svgUrl}") no-repeat center / contain`};
	}

	.category-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

export const HeadingSection = styled.div`
	margin: 1.5rem 1.5rem 0 1.5rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	.name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

export const CategoriesGridSection = styled.div`
	display: flex;
	flex-wrap: wrap;
	margin: 0.75rem 1rem 1.5rem 1rem;
`;

interface Props {
	helmetFunctions: object;
	cityCode: string;
	cityDisplayName: string;
	categoriesAndSubCategoriesInfoByCityCode: any;
	categoriesAndSubCategoriesInfoWorldWide: any;
	lang: string;
}

const CategoriesPage = (props: Props) => {
	const intl = useIntlAdapter();
	const {
		helmetFunctions,
		cityDisplayName,
		categoriesAndSubCategoriesInfoByCityCode,
		categoriesAndSubCategoriesInfoWorldWide,
		cityCode,
		lang,
	} = props;
	const categoriesGridByCityCode =
		cityCode && cityCode !== GLOBAL_CITY_CODE
			? categoriesAndSubCategoriesInfoByCityCode?.map(
					categoryAndSubCategoryInfo => {
						const { name, isCategory, href, as, id } =
							categoryAndSubCategoryInfo;
						return (
							isCategory && (
								<Link
									prefetch={false}
									href={as || href}
									key={id}
									passHref
									legacyBehavior
								>
									<CategoryBlock
										className={'category-block'}
										as={'a'}
										svgUrl={getCategoryIconUrl({
											entityId: id,
											isCategory,
										})}
									>
										<div
											className={'category-icon-wrapper'}
										/>
										<LSpan className={'category-name'}>
											{name}
										</LSpan>
									</CategoryBlock>
								</Link>
							)
						);
					},
			  )
			: null;
	const categoriesGridWorldWide = categoriesAndSubCategoriesInfoWorldWide.map(
		categoryAndSubCategoryInfo => {
			const { name, isCategory, href, as, id } =
				categoryAndSubCategoryInfo;
			return (
				isCategory && (
					<Link
						prefetch={false}
						href={as || href}
						key={id}
						passHref
						legacyBehavior
					>
						<CategoryBlock
							className={'category-block'}
							as={'a'}
							svgUrl={getCategoryIconUrl({
								entityId: id,
								isCategory,
							})}
						>
							<div className={'category-icon-wrapper'} />
							<LSpan className={'category-name'}>{name}</LSpan>
						</CategoryBlock>
					</Link>
				)
			);
		},
	);

	const trackTopAttractionsView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.CATEGORIES_PAGE.SECTION_VIEWED,
				ANALYTICS_EVENTS.CATEGORIES_PAGE.TOP_ATTRACTIONS,
			),
		[],
	);

	return (
		<CityCollectionWrapper>
			<HelmetUtilities {...helmetFunctions} />
			<SpaceBlock />
			<TopAttractionSection
				lang={lang}
				cityCode={cityCode}
				cityName={cityDisplayName}
				isCategoriesPage
				onScrollIntoView={trackTopAttractionsView}
			/>
			<Conditional if={cityCode}>
				<HeadingSection>
					<LH2 className={'name'}>
						{intl.formatMessage(
							'CATEGORY_PAGE.CATEGORIES_CITY',
							cityDisplayName,
						)}
					</LH2>
				</HeadingSection>
				<CategoriesGridSection>
					{categoriesGridByCityCode}
				</CategoriesGridSection>
			</Conditional>
			<HeadingSection>
				<LH2 className={'name'}>
					{cityCode
						? intl.t('CATEGORY_PAGE.CATEGORIES_GLOBAL')
						: intl.t('CATEGORIES')}
				</LH2>
			</HeadingSection>
			<CategoriesGridSection>
				{categoriesGridWorldWide}
			</CategoriesGridSection>
			<SpaceBlock />
			<Conditional if={lang === 'en'}>
				<HowHOWorksCarouselSlice
					isMobile
					sectionViewedEvent={
						ANALYTICS_EVENTS.CATEGORIES_PAGE.SECTION_VIEWED
					}
				/>
			</Conditional>
			<DownloadAppSection />
		</CityCollectionWrapper>
	);
};

const mapStateToProps = (state, ownProps) => {
	const { cityCode, lang } = ownProps;
	const zState = ownProps?.zState ?? {};
	const cityDisplayName = cityCode
		? getCityByCode(zState, cityCode)?.displayName
		: '';
	const categoriesAndSubCategoriesInfoByCityCode =
		getCategoriesAndSubCategoriesInfo(state, ownProps);
	const categoriesAndSubCategoriesInfoWorldWide =
		getCategoriesAndSubCategoriesInfo(state, {
			lang,
			messages: ownProps.messages,
		});
	return {
		categoriesAndSubCategoriesInfoByCityCode,
		categoriesAndSubCategoriesInfoWorldWide,
		cityCode,
		cityDisplayName,
	};
};

const selectCategoriesPageZState = (state: TStoreState) => ({
	cities: getZCitiesMap(state),
});

const ConnectedCategoriesPage = (ownProps: any) => {
	const zState = useZStore(selectCategoriesPageZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	return <CategoriesPage {...ownProps} {...stateProps} dispatch={dispatch} />;
};

export default ConnectedCategoriesPage;
