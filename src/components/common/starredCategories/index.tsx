import React, { forwardRef } from 'react';
import Link from 'next/link';

import {
	CategorySubCategoryIcon,
	SubCategoriesContainer,
	SubCategory,
} from 'Components/common/categoriesAndSubCategories/style';
import { IStarredCategoriesProps } from 'Components/common/starredCategories/interface';

import { getCategoryIconUrl } from 'Utils/imageUtils';

import { strings } from 'Constants/strings';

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
							// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
							<Link href={href} as={as} passHref>
								<SubCategory
									onClick={() =>
										// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
										trackClick({ name: actualName, rank })
									}
								>
									<CategorySubCategoryIcon
										$svgUrl={svgUrl}
										className='subCategoryIcon'
										role='img'
										aria-hidden='true'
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
