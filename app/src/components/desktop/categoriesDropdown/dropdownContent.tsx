'use client';

import React from 'react';
import type { TCategory, TSubCategory } from 'app/src/api/category';
import type { TCity } from 'app/src/api/city';
import type { TCollection } from 'app/src/api/collection';
import type { TCurrencies, TCurrency } from 'app/src/api/currency';
import classNames from 'classnames';
import { useAtomValue } from 'jotai';

import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { ChevronRight } from 'Assets/svg/productCard';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import { formatPrice } from 'Utils/gen';

import {
	ALL_COLLECTIONS,
	GLOBAL_CITY_CODE,
	MAX_COLLECTION_CARDS_IN_HEADER,
} from 'Constants/constants';

import {
	categoriesDropdownContainer,
	categoriesDropdownWrapper,
	categoryContainer,
	categoryList,
	categoryNamesContainer,
	chevronStyles,
	collectionCardWrapper,
	collectionContentInfo,
	collectionName,
	collectionPrice,
	subCategoriesContainer,
} from './styles';

interface Props {
	lang: string;
	cityCode: string;
	cities: Array<TCity>;
	categoriesAndSubCategoriesInfo: Array<TCategory>;
	collections: Array<TCollection>;
	currencies: TCurrencies;
	selectedCategoryId: string | number;
	setSelectedCategoryId: (category: string | number) => void;
}

const CategoryNamesSection = ({
	category,
	onHoverCategory,
	selectedCategoryId,
	lang = 'en',
}: {
	category: TCategory;
	lang?: string;
	selectedCategoryId: Props['selectedCategoryId'];
	onHoverCategory: Props['setSelectedCategoryId'];
}) => {
	const { name, id, urlSlugs } = category;
	const isCategory = category?.subCategories;
	const selected = String(selectedCategoryId) === String(id);
	const categoryClassName = classNames({
		'category-link': true,
		selected,
	});
	const urlSlug = urlSlugs?.[lang.toUpperCase()];

	const handleClick = () => {
		window.location.href = urlSlug;
	};

	return isCategory && String(id) !== ALL_COLLECTIONS ? (
		<div
			onMouseEnter={() => onHoverCategory(id)}
			className={cx(categoryContainer, categoryClassName)}
			onClick={handleClick}
			data-qa-marker={'category-link'}
		>
			<LSpan className={'category-name'}>{name}</LSpan>
			<ChevronRight className={chevronStyles} />
		</div>
	) : isCategory && String(id) === ALL_COLLECTIONS ? (
		<div
			onMouseEnter={() => onHoverCategory(id)}
			className={cx(categoryContainer, categoryClassName)}
			data-qa-marker={'category-link'}
		>
			<LSpan className={'category-name'}>{name}</LSpan>
			<ChevronRight className={chevronStyles} />
		</div>
	) : null;
};

const SubCategoryNamesSection = ({
	category,
	lang = 'en',
}: {
	category: TSubCategory;
	lang?: string;
}) => {
	const { name, urlSlugs } = category;
	const urlSlug = urlSlugs?.[lang.toUpperCase()];

	const handleClick = () => {
		window.location.href = urlSlug;
	};

	return (
		<div
			className={cx(categoryContainer, 'subcategory-section')}
			onClick={handleClick}
			data-qa-marker={'subcategory-link'}
		>
			<LSpan className={'subCategory-name'}>{name}</LSpan>
		</div>
	);
};

const CollectionCard = ({
	collectionInfo,
	lang,
	currentCityCode,
	currencies,
	index,
	cities,
}: {
	collectionInfo: TCollection;
	lang: string;
	currentCityCode: string;
	currencies: TCurrencies;
	index: number;
	cities: Array<TCity>;
}) => {
	const dictionary = useAtomValue(dictionaryAtom);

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
	const cityDisplayName = cities.find(
		city => city.cityCode === cityCode,
	)?.displayName;
	let collectionStartingPrice;
	if (startingPrice) {
		const { listingPrice, currency: currentCurrency } = startingPrice;
		const currency = currencies.find(
			currency => currency.code === currentCurrency,
		);
		collectionStartingPrice = formatPrice(
			listingPrice,
			currency as TCurrency,
		);
	}
	const subHeading =
		currentCityCode &&
		currentCityCode !== GLOBAL_CITY_CODE &&
		collectionStartingPrice
			? `${dictionary.FROM} ${collectionStartingPrice}`
			: cityDisplayName;

	return (
		<div
			className={collectionCardWrapper}
			onClick={() => window.open(collectionUrlAsPath, '_blank')}
			data-qa-marker={'collection-card'}
		>
			<Image
				src={cardImageUrl}
				width={48}
				height={48}
				alt={displayName}
			/>
			<div className={collectionContentInfo}>
				<LSpan className={collectionName}>{displayName}</LSpan>
				<LSpan className={collectionPrice}>{subHeading}</LSpan>
			</div>
		</div>
	);
};

const CategoriesDropdownInformation = ({
	lang,
	cityCode,
	categoriesAndSubCategoriesInfo,
	collections,
	currencies,
	selectedCategoryId,
	setSelectedCategoryId,
	cities,
}: Props) => {
	const subCategoriesInfo: Array<TSubCategory> | undefined =
		categoriesAndSubCategoriesInfo.find(
			category => String(category.id) === String(selectedCategoryId),
		)?.subCategories;

	return (
		<div
			className={categoriesDropdownWrapper}
			data-qa-marker={'categories-dropdown-wrapper'}
		>
			<div className={categoriesDropdownContainer}>
				<div className={categoryNamesContainer}>
					<div className={categoryList}>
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
				</div>
				<div className={subCategoriesContainer}>
					<Conditional if={subCategoriesInfo}>
						{subCategoriesInfo?.map((subCategory, index) => (
							<SubCategoryNamesSection
								key={index}
								category={subCategory}
							/>
						))}
					</Conditional>
					<Conditional if={selectedCategoryId === ALL_COLLECTIONS}>
						{collections.map((collectionInfo, index) => (
							<CollectionCard
								key={index}
								index={index}
								collectionInfo={collectionInfo}
								lang={lang}
								currentCityCode={cityCode}
								currencies={currencies}
								cities={cities}
							/>
						))}
					</Conditional>
				</div>
			</div>
		</div>
	);
};

export default CategoriesDropdownInformation;
