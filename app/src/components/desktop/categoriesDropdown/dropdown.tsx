'use client';

import { useState } from 'react';
import type { TCategory } from 'app/src/api/category';
import type { TCity } from 'app/src/api/city';
import type { TCollection } from 'app/src/api/collection';
import type { TCurrencies } from 'app/src/api/currency';
import { formatString } from 'app/src/utils/strings';
import { useAtomValue } from 'jotai';

import { cx } from '@headout/pixie/css';

import { HamburgerIcon } from 'Assets/svg/header/HamburgerIcon';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { getAllPlacesToVisitURL } from 'Utils/collectionsUtils';

import { ALL_COLLECTIONS, GLOBAL_CITY_CODE } from 'Constants/constants';

import { downloadAppDropdownRecipe, dropdownContainer } from '../header/styles';

import CategoriesDropdownInformation from './dropdownContent';
import { allCategoriesRecipe } from './styles';

type TProps = {
	cityCode: string;
	languageCode: string;
	collections: Array<TCollection>;
	categories: Array<TCategory>;
	cities: Array<TCity>;
	currencies: TCurrencies;
};

const Dropdown = ({
	cityCode,
	languageCode,
	collections,
	categories,
	cities,
	currencies,
}: TProps) => {
	const dictionary = useAtomValue(dictionaryAtom);
	const [showDropdown, setShowDropdown] = useState(false);
	const [selectedCategoryId, setSelectedCategoryId] = useState<
		string | number
	>(ALL_COLLECTIONS);

	const currentCity = cities.find(city => city.cityCode === cityCode);
	const allCategories = [
		{
			name:
				cityCode === GLOBAL_CITY_CODE
					? dictionary.TOP_ATTRACTION.GLOBAL
					: formatString(
							dictionary.TOP_ATTRACTION.CITY,
							currentCity?.displayName,
					  ),
			id: ALL_COLLECTIONS,
			urlSlugs: getAllPlacesToVisitURL({ lang: languageCode, cityCode }),
			subCategories: [],
		},
		...categories,
	] as Array<TCategory>;

	const onHoverCategory = (categoryId: number | string) =>
		setSelectedCategoryId(categoryId);

	const handleFocus = () => setShowDropdown(true);

	const handleBlur = () => setShowDropdown(false);

	const { container } = downloadAppDropdownRecipe();

	const {
		container: allCategoriesContainer,
		icon,
		text,
	} = allCategoriesRecipe();

	return (
		<div>
			<div className={container} onMouseLeave={handleBlur}>
				<button
					className={allCategoriesContainer}
					onMouseEnter={handleFocus}
					data-qa-marker='all-categories-dropdown'
				>
					<span role='img' className={icon}>
						<HamburgerIcon />
					</span>
					<span className={text}>{dictionary.ALL_CATEGORIES}</span>
				</button>

				<div
					className={cx(
						dropdownContainer,
						'categories-dropdown',
						'full-width',
						showDropdown ? 'show-categories-dropdown' : '',
					)}
				>
					<CategoriesDropdownInformation
						cityCode={cityCode}
						lang={languageCode}
						currencies={currencies}
						cities={cities}
						collections={collections}
						categoriesAndSubCategoriesInfo={allCategories}
						selectedCategoryId={selectedCategoryId}
						setSelectedCategoryId={onHoverCategory}
					/>
				</div>
			</div>
		</div>
	);
};

export default Dropdown;
