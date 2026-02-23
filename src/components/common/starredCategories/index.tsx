import { forwardRef } from 'react';

import { Icon } from '@headout/eevee';
import { getIconName } from '@headout/onix/web/utils/index';
import { css } from '@headout/pixie/css';

import {
	catTextStyles,
	StyledSubCategoryLinkCTA,
	SubCategoriesContainer,
} from 'Components/common/categoriesAndSubCategories/style';
import LinkCTA from 'Components/common/linkCTA';
import type { IStarredCategoriesProps } from 'Components/common/starredCategories/interface';

const StarredCategories = forwardRef<HTMLDivElement, IStarredCategoriesProps>(
	(
		{
			starredCategoriesAndSubcategories,
			trackClick,
			isMobile,
			overrideStyles = {},
		},
		ref,
	) => {
		if (!starredCategoriesAndSubcategories.length) return null;

		return (
			<SubCategoriesContainer
				$isActive
				$isExperiencePage
				ref={ref}
				className={css(overrideStyles.wrapper ?? {})}
			>
				{starredCategoriesAndSubcategories?.map(
					({
						entityDetails: {
							name,
							id,
							as,
							actualName,
							isCategory,
							heading,
						},
						rank,
					}) => {
						const subCatIconName = getIconName(
							isCategory
								? { categoryId: id }
								: { subcategoryId: id },
						);

						const finalName = name ?? actualName;

						const subCategoryText = heading ?? finalName;

						return (
							<StyledSubCategoryLinkCTA key={as}>
								<LinkCTA
									as='anchor'
									href={as!}
									text={subCategoryText}
									underline
									onClick={() => {
										trackClick?.({
											name: actualName,
											rank,
										});
									}}
									size={isMobile ? 'regular' : 'medium'}
									leadingIcon={
										<Icon
											iconName={subCatIconName}
											height={isMobile ? '' : 16}
											width={isMobile ? 12 : 16}
										/>
									}
									className={isMobile ? catTextStyles : ''}
								/>
							</StyledSubCategoryLinkCTA>
						);
					},
				)}
			</SubCategoriesContainer>
		);
	},
);

StarredCategories.displayName = 'StarredCategories';

export default StarredCategories;
