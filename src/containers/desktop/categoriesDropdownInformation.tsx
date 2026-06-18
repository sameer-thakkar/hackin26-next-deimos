// @ts-nocheck
import React from 'react';
import Router from 'next/router';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LinkCTA from 'Components/common/linkCTA';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { ChevronRight } from 'Assets/svg/productCard';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	categoryDropdownProps,
	getSubCategoriesInfoByCategoryId,
} from 'Utils/categoryUtils';
import { getCityDisplayName } from 'Utils/cityUtils';
import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ALL_COLLECTIONS,
	GLOBAL_CITY_CODE,
	MAX_COLLECTION_CARDS_IN_HEADER,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CategoriesDropdownWrapper = styled.div`
	width: 100vw;
	height: 32.0625rem;
	border-bottom: 1px solid ${colors.GREY['E2']};
	background-color: ${colors.WHITE};
`;

const CategoriesDropdownContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 3rem auto 3rem auto;
	display: flex;
`;

const CategoryNamesContainer = styled.div`
	width: 17.5rem;
	height: 27.0625rem;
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
		width: 0.0625rem;
		height: 0.0625rem;
	}

	&::-webkit-scrollbar-thumb {
		background-color: ${colors.GREY['88']};
	}
`;

const CategoryContainer = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 1.5rem;

	&.category-link {
		font-size: 10px;
		line-height: 0.625rem;
		gap: 0.5rem;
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
		margin-bottom: 1rem;
		margin-right: 1.5rem;
		width: 17.625rem;
		font-size: 10px;
		line-height: 0.625rem;
	}

	.category-name {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY['66']};
	}

	svg {
		width: 1rem;
		min-width: 1rem;
		height: 1rem;
		margin-right: 1.5rem;
	}

	.subCategory-name {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY['66']};
	}
`;

const SubCategoriesContainer = styled.div`
	display: flex;
	flex-direction: column;
	height: 26rem;
	width: 57.5rem;
	flex-wrap: wrap;
	margin-left: 1.5rem;
`;

const SubcategoryNameWrapper = styled.div`
	margin-bottom: 1rem;
	margin-right: 1.5rem;
	a {
		color: ${colors.GREY['66']};
		width: 17.625rem;
		&:hover {
			color: ${colors.PURPS};
		}
	}
`;

const CollectionCardWrapper = styled.div`
	display: flex;
	width: 17.625rem;
	height: 3rem;
	margin-right: 1.5rem;
	margin-bottom: 2rem;

	&.collection-card {
		font-size: 10px;
		line-height: 0.625rem;
	}

	img {
		border-radius: 0.25rem;
		max-width: fit-content;
	}
`;

const CollectionContentInfo = styled.div`
	margin-left: 0.75rem;
	display: flex;
	flex-direction: column;
	justify-content: center;

	.collection-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		color: ${colors.GREY['44']};
	}

	.collection-price {
		margin-top: 0.1786rem;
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
	onCategoryClick?: (category: string, rank: number) => void;
	onSubCategoryClick?: (subCategory: string, rank: number) => void;
	onCollectionClick?: (collection: string, rank: number) => void;
}

const CategoryNamesSection = ({
	category,
	onHoverCategory,
	selectedCategoryId,
	onCategoryClick,
}) => {
	const { name, as, isCategory, id } = category;
	const categoryClassName = classNames({
		'category-link': true,
		selected: selectedCategoryId === id,
	});
	const handleCategoryClick = () => {
		onCategoryClick?.(name);
		Router.push(as);
	};
	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			const next = (e.currentTarget as HTMLElement)
				.nextElementSibling as HTMLElement;
			next?.focus();
		}
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			const prev = (e.currentTarget as HTMLElement)
				.previousElementSibling as HTMLElement;
			prev?.focus();
		}
		if (e.key === 'ArrowRight') {
			e.preventDefault();
			const firstRightItem = document.querySelector<HTMLElement>(
				'[data-subcategory-item], [data-collection-item]',
			);
			firstRightItem?.focus();
		}
		if ((e.key === 'Enter' || e.key === ' ') && id !== ALL_COLLECTIONS) {
			e.preventDefault();
			handleCategoryClick();
		}
	};
	return (
		<CategoryContainer
			onMouseEnter={() => onHoverCategory(id)}
			onFocus={() => onHoverCategory(id)}
			className={categoryClassName}
			onClick={id !== ALL_COLLECTIONS ? handleCategoryClick : null}
			role='menuitem'
			tabIndex={-1}
			onKeyDown={handleKeyDown}
			data-category-item
		>
			<LSpan className={'category-name'}>{name}</LSpan>
			<ChevronRight />
		</CategoryContainer>
	);
};

const SubCategoryNamesSection = ({ category, onSubCategoryClick }) => {
	const { name, as } = category;
	const handleSubCategoryClick = () => {
		onSubCategoryClick?.(name);
		Router.push(as);
	};
	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			const wrapper = (e.currentTarget as HTMLElement).closest(
				'[data-subcategory-wrapper]',
			);
			const nextBtn = (
				wrapper?.nextElementSibling as HTMLElement
			)?.querySelector<HTMLElement>('[data-subcategory-item]');
			nextBtn?.focus();
		}
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			const wrapper = (e.currentTarget as HTMLElement).closest(
				'[data-subcategory-wrapper]',
			);
			const prevBtn = (
				wrapper?.previousElementSibling as HTMLElement
			)?.querySelector<HTMLElement>('[data-subcategory-item]');
			prevBtn?.focus();
		}
		if (e.key === 'ArrowLeft') {
			e.preventDefault();
			const selectedCat = document.querySelector<HTMLElement>(
				'[data-category-item].selected',
			);
			selectedCat?.focus();
		}
	};
	return (
		<SubcategoryNameWrapper data-subcategory-wrapper>
			<LinkCTA
				className={'subcategory-section'}
				onClick={handleSubCategoryClick}
				onKeyDown={handleKeyDown}
				as='button'
				text={name}
				underline={false}
				size='medium'
				role='menuitem'
				tabIndex={-1}
				data-subcategory-item
			/>
		</SubcategoryNameWrapper>
	);
};

const CollectionCard = ({
	collectionInfo,
	lang,
	citiesMap,
	currentCityCode,
	currenciesMap,
	index,
	onCollectionClick,
}) => {
	const intl = useIntlAdapter();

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
			? `${intl.t('FROM')} ${collectionStartingPrice}`
			: cityDisplayName;

	const handleCollectionClick = () => {
		onCollectionClick?.(displayName, index);
		window.open(collectionUrlAsPath, '_blank');
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			const next = (e.currentTarget as HTMLElement)
				.nextElementSibling as HTMLElement;
			next?.focus();
		}
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			const prev = (e.currentTarget as HTMLElement)
				.previousElementSibling as HTMLElement;
			prev?.focus();
		}
		if (e.key === 'ArrowLeft') {
			e.preventDefault();
			const selectedCat = document.querySelector<HTMLElement>(
				'[data-category-item].selected',
			);
			selectedCat?.focus();
		}
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			handleCollectionClick();
		}
	};

	return (
		<CollectionCardWrapper
			className={'collection-card'}
			onClick={handleCollectionClick}
			onKeyDown={handleKeyDown}
			tabIndex={-1}
			role='menuitem'
			data-collection-item
		>
			<Image src={cardImageUrl} width={48} height={48} alt='' />
			<CollectionContentInfo>
				<LSpan className={'collection-name'}>{displayName}</LSpan>
				<LSpan className={'collection-price'}>{subHeading}</LSpan>
			</CollectionContentInfo>
		</CollectionCardWrapper>
	);
};

const CategoriesDropdownInformation = (props: Props) => {
	const intl = useIntlAdapter();
	const {
		lang,
		cityCode,
		categoriesAndSubCategoriesInfo,
		collectionInfoByCardIds,
		citiesMap,
		currenciesMap,
		isHeaderDropdown,
		selectedCategoryId,
		setSelectedCategoryId,
		onCategoryClick,
		onSubCategoryClick,
		onCollectionClick,
	} = props;
	const currentCityDisplayName = getCityDisplayName(citiesMap, cityCode);
	const topAttractionsTitle =
		cityCode === GLOBAL_CITY_CODE
			? intl.t('TOP_ATTRACTION.GLOBAL')
			: currentCityDisplayName
			? intl.formatMessage('TOP_ATTRACTION.CITY', currentCityDisplayName)
			: intl.t('TOP_ATTRACTION.NO_CITY');
	const subCategoriesInfo = getSubCategoriesInfoByCategoryId(
		categoriesAndSubCategoriesInfo,
		selectedCategoryId,
	);
	return (
		<CategoriesDropdownWrapper>
			<CategoriesDropdownContainer>
				<CategoryNamesContainer role='menu' aria-label='Categories'>
					<div className={'categoryList'}>
						{categoriesAndSubCategoriesInfo
							.filter(({ isCategory }) => isCategory)
							.map((category, index) => {
								// Header category names are derived in selector code that may not
								// always receive `messages`; use hook-backed intl as a safe source.
								// This keeps the Top Attractions label translated in the dropdown.
								const resolvedCategory =
									isHeaderDropdown &&
									category.id === ALL_COLLECTIONS
										? {
												...category,
												name: topAttractionsTitle,
										  }
										: category;
								return (
									<CategoryNamesSection
										key={index}
										category={resolvedCategory}
										onHoverCategory={setSelectedCategoryId}
										selectedCategoryId={selectedCategoryId}
										onCategoryClick={name => {
											onCategoryClick?.(name, index + 1);
										}}
									/>
								);
							})}
					</div>
				</CategoryNamesContainer>
				<SubCategoriesContainer>
					<Conditional if={subCategoriesInfo}>
						{subCategoriesInfo.map((subCategory, index) => (
							<SubCategoryNamesSection
								key={index}
								category={subCategory}
								onSubCategoryClick={name =>
									onSubCategoryClick?.(name, index + 1)
								}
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
									onCollectionClick={name =>
										onCollectionClick?.(name, index + 1)
									}
								/>
							),
						)}
					</Conditional>
				</SubCategoriesContainer>
			</CategoriesDropdownContainer>
		</CategoriesDropdownWrapper>
	);
};

const ConnectedCategoriesDropdownInformation = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		categoryDropdownProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<CategoriesDropdownInformation
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
};

export default ConnectedCategoriesDropdownInformation;
