// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import Link from 'next/link';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

/* Constants */
import { strings } from 'Constants/strings';
import { GLOBAL_CITY_CODE } from 'Constants/constants';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/collectionsUtils';
import { getCategoryIconUrl } from 'Utils/imageUtils';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const CityCollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;
`;

const SpaceBlock = styled.div`
	width: 100vw;
	height: 0.8em;
`;

export const CategoryBlock = styled.div`
	width: calc(50vw - 3.2rem);
	height: 4.4rem;
	display: flex;
	align-items: center;
	justify-content: flex-start;
	border: 1px solid ${colors.GREY['E2']};
	border-radius: 0.4rem;
	padding: 1.4rem 1.2rem;
	margin: 1.2rem 0.8rem 0 0.8rem;
	background: ${colors.WHITE};

	.category-icon-wrapper {
		width: 1.4rem;
		height: 1.4rem;
		margin-right: 0.8rem;
		background-color: ${colors.GREY_DS.G2};
		mask: ${({ svgUrl }) => `url("${svgUrl}") no-repeat center / contain`};
	}

	.category-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

export const HeadingSection = styled.div`
	margin: 2.4em 2.4em 0 2.4em;
	.name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

export const CategoriesGridSection = styled.div`
	display: flex;
	flex-wrap: wrap;
	margin: 1.2em 1.6em 2.4em 1.6em;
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
								<Link href={href} as={as} key={id} passHref>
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
					<Link href={href} as={as} key={id} passHref>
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

	return (
		<CityCollectionWrapper>
			<HelmetUtilities {...helmetFunctions} />
			<SpaceBlock />
			<TopAttractionSection
				lang={lang}
				cityCode={cityCode}
				cityName={cityDisplayName}
				isCategoriesPage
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
