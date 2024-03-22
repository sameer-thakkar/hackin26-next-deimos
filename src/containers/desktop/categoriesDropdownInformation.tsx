// @ts-nocheck
import React from 'react';
import { connect } from 'react-redux';
import Router from 'next/router';
import classNames from 'classnames';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { ChevronRight } from 'Assets/svg/productCard';

import { getCityDisplayName } from 'Utils/cityUtils';
import {
	categoryDropdownProps,
	getCollectionUrlAsPath,
	getSubCategoriesInfoByCategoryId,
} from 'Utils/collectionsUtils';
import { formatPrice } from 'Utils/gen';

import {
	ALL_COLLECTIONS,
	GLOBAL_CITY_CODE,
	MAX_COLLECTION_CARDS_IN_HEADER,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CategoriesDropdownWrapper = styled.div`
	width: 100vw;
	height: 51.3em;
	border-bottom: 1px solid ${colors.GREY['E2']};
	background-color: ${colors.WHITE};
`;

const CategoriesDropdownContainer = styled.div`
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 4.8em auto 4.8em auto;
	display: flex;
`;

const CategoryNamesContainer = styled.div`
	width: 28em;
	height: 43.3em;
	display: flex;
	flex-direction: column;
	overflow-y: scroll;

	.categoryList {
		display: flex;
		flex-direction: column;
	}

	&::-webkit-scrollbar-track {
		background-color: ${colors.GREY['G7']};
	}

	&::-webkit-scrollbar {
		width: 0.1em;
		height: 0.1em;
	}

	&::-webkit-scrollbar-thumb {
		background-color: ${colors.GREY['88']};
	}
`;

const CategoryContainer = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 2.4em;

	&.category-link {
		font-size: 10px;
		line-height: 1em;

		&:last-child {
			margin-bottom: 0;
		}
	}

	&:hover,
	&.selected {
		.category-name,
		.subCategory-name {
			color: ${colors.PURPS};
		}

		svg {
			path {
				stroke: ${colors.PURPS};
			}
		}
	}

	&.subcategory-section {
		margin-bottom: 1.6rem;
		margin-right: 2.4em;
		width: 28.2em;
		font-size: 10px;
		line-height: 1em;
	}

	.category-name {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY['66']};
	}

	svg {
		width: 1.6em;
		height: 1.6em;
		margin-right: 2.4em;
	}

	.subCategory-name {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY['66']};
	}
`;

const SubCategoriesContainer = styled.div`
	display: flex;
	flex-direction: column;
	height: 41.6em;
	flex-wrap: wrap;
	margin-left: 2.4em;
`;

const CollectionCardWrapper = styled.div`
	display: flex;
	width: 28.2em;
	height: 4.8em;
	margin-right: 2.4em;
	margin-bottom: 3.2em;

	&.collection-card {
		font-size: 10px;
		line-height: 1em;
	}

	img {
		border-radius: 0.4em;
		max-width: fit-content;
	}
`;

const CollectionContentInfo = styled.div`
	margin-left: 1.2em;
	display: flex;
	flex-direction: column;
	justify-content: center;

	.collection-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		color: ${colors.GREY['44']};
	}

	.collection-price {
		margin-top: 0.2857142857em;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY['66']};
	}
`;

interface Props {
	lang: string;
	cityCode: string;
	categoriesAndSubCategoriesInfo: object;
	collectionInfoByCardIds: object;
	isHeaderDropdown: boolean;
	citiesMap: object;
	currenciesMap: object;
	selectedCategoryId: string;
	setSelectedCategoryId: (category: string) => void;
}

const CategoryNamesSection = ({
	category,
	onHoverCategory,
	selectedCategoryId,
}) => {
	const { name, as, isCategory, id } = category;
	const categoryClassName = classNames({
		'category-link': true,
		selected: selectedCategoryId === id,
	});
	return isCategory && id !== ALL_COLLECTIONS ? (
		<CategoryContainer
			onMouseEnter={() => onHoverCategory(id)}
			className={categoryClassName}
			onClick={() => Router.push(as)}
		>
			<LSpan className={'category-name'}>{name}</LSpan>
			<ChevronRight />
		</CategoryContainer>
	) : isCategory && id === ALL_COLLECTIONS ? (
		<CategoryContainer
			onMouseEnter={() => onHoverCategory(id)}
			className={categoryClassName}
		>
			<LSpan className={'category-name'}>{name}</LSpan>
			<ChevronRight />
		</CategoryContainer>
	) : null;
};

const SubCategoryNamesSection = ({ category }) => {
	const { name, as } = category;
	return (
		<CategoryContainer
			className={'subcategory-section'}
			onClick={() => Router.push(as)}
		>
			<LSpan className={'subCategory-name'}>{name}</LSpan>
		</CategoryContainer>
	);
};

const CollectionCard = ({
	collectionInfo,
	lang,
	citiesMap,
	currentCityCode,
	currenciesMap,
	index,
}) => {
	if (index >= MAX_COLLECTION_CARDS_IN_HEADER) return null;
	const { displayName, cardImageUrl, urlSlugs, startingPrice, cityCode } =
		collectionInfo;
	const collectionUrlAsPath = getCollectionUrlAsPath({
		urlSlugs,
		lang,
		city:
			currentCityCode !== cityCode && currentCityCode !== GLOBAL_CITY_CODE
				? currentCityCode
				: '',
	});
	const cityDisplayName = getCityDisplayName(citiesMap, cityCode);
	let collectionStartingPrice;
	if (startingPrice) {
		const { listingPrice, currency } = startingPrice;
		const currencyObj = currenciesMap?.[currency];
		collectionStartingPrice = formatPrice(listingPrice, currencyObj);
	}
	const subHeading =
		currentCityCode &&
		currentCityCode !== GLOBAL_CITY_CODE &&
		collectionStartingPrice
			? `${strings.FROM} ${collectionStartingPrice}`
			: cityDisplayName;

	return (
		<CollectionCardWrapper
			className={'collection-card'}
			onClick={() => window.open(collectionUrlAsPath, '_blank')}
		>
			<Image
				src={cardImageUrl}
				width={48}
				height={48}
				alt={displayName}
			/>
			<CollectionContentInfo>
				<LSpan className={'collection-name'}>{displayName}</LSpan>
				<LSpan className={'collection-price'}>{subHeading}</LSpan>
			</CollectionContentInfo>
		</CollectionCardWrapper>
	);
};

const CategoriesDropdownInformation = (props: Props) => {
	const {
		lang,
		cityCode,
		categoriesAndSubCategoriesInfo,
		collectionInfoByCardIds,
		citiesMap,
		currenciesMap,
		selectedCategoryId,
		setSelectedCategoryId,
	} = props;
	const subCategoriesInfo = getSubCategoriesInfoByCategoryId(
		categoriesAndSubCategoriesInfo,
		selectedCategoryId,
	);
	return (
		<CategoriesDropdownWrapper>
			<CategoriesDropdownContainer>
				<CategoryNamesContainer>
					<div className={'categoryList'}>
						{categoriesAndSubCategoriesInfo.map(
							(category, index) => (
								<CategoryNamesSection
									key={index}
									category={category}
									onHoverCategory={setSelectedCategoryId}
									selectedCategoryId={selectedCategoryId}
								/>
							),
						)}
					</div>
				</CategoryNamesContainer>
				<SubCategoriesContainer>
					<Conditional if={subCategoriesInfo}>
						{subCategoriesInfo.map((subCategory, index) => (
							<SubCategoryNamesSection
								key={index}
								category={subCategory}
							/>
						))}
					</Conditional>
					<Conditional if={selectedCategoryId === ALL_COLLECTIONS}>
						{collectionInfoByCardIds.map(
							(collectionInfo, index) => (
								<CollectionCard
									key={index}
									index={index}
									collectionInfo={collectionInfo}
									lang={lang}
									currentCityCode={cityCode}
									citiesMap={citiesMap}
									currenciesMap={currenciesMap}
								/>
							),
						)}
					</Conditional>
				</SubCategoriesContainer>
			</CategoriesDropdownContainer>
		</CategoriesDropdownWrapper>
	);
};

export default connect(categoryDropdownProps)(CategoriesDropdownInformation);
