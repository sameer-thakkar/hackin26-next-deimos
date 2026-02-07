// @ts-nocheck
import React, { useMemo } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import DownloadAppSection from 'Components/common/downloadAppSection';
import LazyComponent from 'Components/common/lazyComponent';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TopAttractionSection from 'Components/mobile/topAttractionSection';

import { trackSectionViews } from 'Utils/analytics';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/collectionsUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getCategoryIconUrl } from 'Utils/imageUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { GLOBAL_CITY_CODE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const HowHOWorksCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarousel" */ 'Components/common/HowHOWorksCarousel'
	).then(mod => mod.HowHOWorksCarousel),
);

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
									href={href}
									as={as}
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
					<Link href={href} as={as} key={id} passHref legacyBehavior>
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
						{strings.formatString(
							strings.CATEGORY_PAGE.CATEGORIES_CITY,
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
						? strings.CATEGORY_PAGE.CATEGORIES_GLOBAL
						: strings.CATEGORIES}
				</LH2>
			</HeadingSection>
			<CategoriesGridSection>
				{categoriesGridWorldWide}
			</CategoriesGridSection>
			<SpaceBlock />
			<Conditional if={lang === 'en'}>
				<LazyComponent placeHolderHeight='417px'>
					<HowHOWorksCarousel isMobile />
				</LazyComponent>
			</Conditional>
			<DownloadAppSection />
		</CityCollectionWrapper>
	);
};

const mapStateToProps = (state, ownProps) => {
	const { cityCode, lang } = ownProps;
	const cityDisplayName = cityCode
		? state?.city?.citiesMap?.[cityCode]?.displayName
		: '';
	const categoriesAndSubCategoriesInfoByCityCode =
		getCategoriesAndSubCategoriesInfo(state, ownProps);
	const categoriesAndSubCategoriesInfoWorldWide =
		getCategoriesAndSubCategoriesInfo(state, { lang });
	return {
		categoriesAndSubCategoriesInfoByCityCode,
		categoriesAndSubCategoriesInfoWorldWide,
		cityCode,
		cityDisplayName,
	};
};

export default connect(mapStateToProps)(CategoriesPage);
