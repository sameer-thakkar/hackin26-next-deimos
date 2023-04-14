import React, { forwardRef, MouseEventHandler, useState } from 'react';
import Link from 'next/link';

import { ICategoriesAndSubCategoriesProps } from 'Components/common/categoriesAndSubCategories/interface';
import {
	CategorySubCategoryIcon,
	HorizontalTabSection,
	Spacer,
	SubCategoriesContainer,
	SubCategory,
	Tab,
	TabSectionMobile,
} from 'Components/common/categoriesAndSubCategories/style';
import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import DynamicWidthContentCarousel from 'Components/desktop/dynamicWidthContentCarousel';

import { trackEvent } from 'Utils/analytics';
import { getCategoryIconUrl } from 'Utils/imageUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const CategoriesAndSubCategories = forwardRef<
	HTMLDivElement,
	ICategoriesAndSubCategoriesProps
>(
	(
		{ categoriesAndSubcategories, className, city, isMobile, trackClick },
		ref,
	) => {
		const [activeCategory, setActiveCategory] = useState<number>(
			Array.from(categoriesAndSubcategories.keys())[0],
		);

		const trackClickCategory = (name: string) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_TAB,
				[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
			});
		};

		const changeActiveCategory = (id: number) => {
			setActiveCategory(id);
		};

		const getCategoryTabs = () =>
			categoriesAndSubcategories &&
			Array.from(categoriesAndSubcategories.values()).map(
				({ entityDetails }, index, array) => {
					const { id, name, actualName } = entityDetails;
					const svgUrl = getCategoryIconUrl({
						entityId: id,
						isCategory: true,
					});
					const title = city
						? strings.formatString(
								strings.BROWSE_BY_THEMES.CATEGORY_SUB_IN_CITY,
								name,
								city,
						  )
						: name;
					const onClick: MouseEventHandler<HTMLDivElement> = e => {
						trackClickCategory(actualName);
						changeActiveCategory(id);
						e.currentTarget.scrollIntoView({
							behavior: 'smooth',
							block: 'nearest',
							inline: 'center',
						});
					};

					return (
						<>
							<Tab
								$isActive={activeCategory === id}
								onClick={onClick}
								title={title}
							>
								<CategorySubCategoryIcon
									$isActive={activeCategory === id}
									$svgUrl={svgUrl}
									$isCategory
								/>
								<span className='categoryText'>{name}</span>
							</Tab>

							<Conditional if={index < array.length - 1}>
								<Spacer />
							</Conditional>
						</>
					);
				},
			);

		if (!categoriesAndSubcategories.size || !activeCategory) return null;

		return (
			<HorizontalTabSection className={className} ref={ref}>
				<RenderOneOf
					positionalConditions={[isMobile, !isMobile]}
					noDefault
				>
					<TabSectionMobile>{getCategoryTabs()}</TabSectionMobile>
					<DynamicWidthContentCarousel scrollAllInView trackMovement>
						{getCategoryTabs()}
					</DynamicWidthContentCarousel>
				</RenderOneOf>
				{categoriesAndSubcategories.size &&
					Array.from(categoriesAndSubcategories.values()).map(
						({ subCategories, entityDetails }) => {
							const {
								id: categoryId,
								name,
								as,
								href,
								actualName,
							} = entityDetails;

							const viewAllText = city
								? strings.formatString(
										strings.BROWSE_BY_THEMES
											.VIEW_ALL_CATEGORY_SUB_IN_CITY,
										name,
										city,
								  )
								: strings.formatString(
										strings.BROWSE_BY_THEMES
											.VIEW_ALL_CATEGORY,
										name,
								  );

							return (
								<SubCategoriesContainer
									$isActive={activeCategory === categoryId}
								>
									{subCategories &&
										subCategories.map(
											({
												name,
												id,
												as,
												href,
												actualName,
											}) => {
												const svgUrl =
													getCategoryIconUrl({
														entityId: id,
														isCategory: false,
													});

												const subCategoryText = city
													? strings.formatString(
															strings
																.BROWSE_BY_THEMES
																.CATEGORY_SUB_IN_CITY,
															name,
															city,
													  )
													: name;

												return (
													<Link
														// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
														href={href}
														as={as}
														passHref
													>
														<SubCategory
															title={
																subCategoryText
															}
															onClick={() =>
																// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
																trackClick({
																	name: actualName,
																})
															}
														>
															<CategorySubCategoryIcon
																$svgUrl={svgUrl}
																className='subCategoryIcon'
															/>
															<span className='subCategoryText'>
																{
																	subCategoryText
																}
															</span>
														</SubCategory>
													</Link>
												);
											},
										)}
									{/* @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message */}
									<Link href={href} as={as} passHref>
										<SubCategory
											title={viewAllText}
											onClick={() =>
												// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
												trackClick({ name: actualName })
											}
										>
											<span className='subCategoryText'>
												{viewAllText}
											</span>
										</SubCategory>
									</Link>
								</SubCategoriesContainer>
							);
						},
					)}
			</HorizontalTabSection>
		);
	},
);

export default CategoriesAndSubCategories;
