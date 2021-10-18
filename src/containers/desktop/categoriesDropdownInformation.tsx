// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import classNames from 'classnames';
import { connect } from 'react-redux';
import Link from 'next/link';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';
import LazyImage from 'Components/common/lazyImage';

/* Utilities */
import {
	categoryDropdownProps,
	getCollectionUrlAsPath,
	getCollectionUrlHref,
	getSubCategoriesInfoByCategoryId,
} from 'Utils/collectionsUtils';
import { getCityDisplayName } from 'Utils/cityUtils';
import { formatPrice } from 'Utils/gen';

/* Constants */
import {
	ALL_COLLECTIONS,
	GLOBAL_CITY_CODE,
	MAX_COLLECTION_CARDS_IN_HEADER,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Assets */
import { ChevronRight } from 'Assets/svg/productCard';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const CategoriesDropdownWrapper = styled.div`
	width: 100vw;
	height: 51.3em;
	border-bottom: 1px solid ${colors.GREY['E2']};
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
}

const CategoryNamesSection = ({
	category,
	onHoverCategory,
	selectedCategoryId,
}) => {
	const { name, as, href, isCategory, id } = category;
	const categoryClassName = classNames({
		'category-link': true,
		selected: selectedCategoryId === id,
	});
	return isCategory && id !== ALL_COLLECTIONS ? (
		<Link as={as} href={href} passHref>
			<CategoryContainer
				onMouseEnter={() => onHoverCategory(id)}
				className={categoryClassName}
				as={'a'}
			>
				<LSpan className={'category-name'}>{name}</LSpan>
				<ChevronRight />
			</CategoryContainer>
		</Link>
	) : isCategory && id === ALL_COLLECTIONS ? (
		<CategoryContainer
			onMouseEnter={() => onHoverCategory(id)}
			className={categoryClassName}
			as={'a'}
		>
			<LSpan className={'category-name'}>{name}</LSpan>
			<ChevronRight />
		</CategoryContainer>
	) : null;
};

const SubCategoryNamesSection = ({ category }) => {
	const { name, as, href } = category;
	return (
		<Link as={as} href={href} passHref>
			<CategoryContainer className={'subcategory-section'} as={'a'}>
				<LSpan className={'subCategory-name'}>{name}</LSpan>
			</CategoryContainer>
		</Link>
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
	const {
		displayName,
		cardImageUrl,
		id,
		urlSlugs,
		startingPrice,
		cityCode,
	} = collectionInfo;
	const collectionUrlAsPath = getCollectionUrlAsPath({
		urlSlugs,
		lang,
		isAmp: false,
	});
	const collectionUrlHref = getCollectionUrlHref({
		id,
		lang,
		isAmp: false,
	});
	const cityDisplayName = getCityDisplayName(citiesMap, cityCode);
	let collectionStartingPrice;
	if (startingPrice) {
		const { listingPrice, currency } = startingPrice;
		const currencyObj = currenciesMap.get(currency);
		collectionStartingPrice = formatPrice(listingPrice, currencyObj);
	}
	const subHeading =
		currentCityCode &&
		currentCityCode !== GLOBAL_CITY_CODE &&
		collectionStartingPrice
			? `${strings.TOP_ATTRACTION.FROM} ${collectionStartingPrice}`
			: cityDisplayName;
	return (
		<Link as={collectionUrlAsPath} href={collectionUrlHref} passHref>
			<CollectionCardWrapper className={'collection-card'} as={'a'}>
				<LazyImage
					url={cardImageUrl}
					width={48}
					height={48}
					alt={displayName}
					render={false}
				/>
				<CollectionContentInfo>
					<LSpan className={'collection-name'}>{displayName}</LSpan>
					<LSpan className={'collection-price'}>{subHeading}</LSpan>
				</CollectionContentInfo>
			</CollectionCardWrapper>
		</Link>
	);
};

const CategoriesDropdownInformation = (props: Props) => {
	const [selectedCategoryId, setSelectedCategoryId] = React.useState(
		ALL_COLLECTIONS,
	);
	const {
		lang,
		cityCode,
		categoriesAndSubCategoriesInfo,
		collectionInfoByCardIds,
		citiesMap,
		currenciesMap,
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
						{subCategoriesInfo.map(subCategory => (
							<SubCategoryNamesSection category={subCategory} />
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
