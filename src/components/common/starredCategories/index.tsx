import React, { forwardRef } from 'react';

import Link from 'next/link';

import { getCategoryIconUrl } from 'Utils/imageUtils';

import { strings } from 'Constants/strings';

import {
	CategorySubCategoryIcon,
	SubCategory,
	SubCategoriesContainer,
} from 'Components/common/categoriesAndSubCategories/style';
import { IStarredCategoriesProps } from 'Components/common/starredCategories/interface';

const StarredCategories = forwardRef<HTMLDivElement, IStarredCategoriesProps>(
	({ city, starredCategoriesAndSubcategories, trackClick }, ref) => {
		if (!starredCategoriesAndSubcategories.length) return null;

		return (
			<SubCategoriesContainer $isActive $isExperiencePage ref={ref}>
				{starredCategoriesAndSubcategories?.map(
					({
						entityDetails: {
							name,
							id,
							as,
							href,
							actualName,
							isCategory,
						},
						rank,
					}) => {
						const svgUrl = getCategoryIconUrl({
							entityId: id,
							isCategory,
						});

						const finalName = name ?? actualName;

						const subCategoryText = city
							? strings.formatString(
									strings.BROWSE_BY_THEMES
										.CATEGORY_SUB_IN_CITY,
									finalName,
									city,
							  )
							: finalName;

						return (
							<Link href={href} as={as} passHref>
								<SubCategory
									title={subCategoryText}
									onClick={() =>
										trackClick({ name: actualName, rank })
									}
								>
									<CategorySubCategoryIcon
										$svgUrl={svgUrl}
										className='subCategoryIcon'
									/>
									<span className='subCategoryText'>
										{subCategoryText}
									</span>
								</SubCategory>
							</Link>
						);
					},
				)}
			</SubCategoriesContainer>
		);
	},
);

export default StarredCategories;
