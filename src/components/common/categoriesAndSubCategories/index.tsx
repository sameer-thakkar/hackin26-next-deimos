import type { MouseEventHandler } from 'react';
import React, { forwardRef, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import classNames from 'classnames';

import { Box, Icon } from '@headout/eevee';
import { getEntityIcon } from '@headout/onix/web/utils/index';
import { css } from '@headout/pixie/css';

import type { ICategoriesAndSubCategoriesProps } from 'Components/common/categoriesAndSubCategories/interface';
import {
	catTextStyles,
	HorizontalTabSection,
	StyledSubCategoryLinkCTA,
	SubCategoriesContainer,
	Tab,
	TabContentContainer,
	TabHighlight,
} from 'Components/common/categoriesAndSubCategories/style';
import Conditional from 'Components/common/conditional';
import LinkCTA from 'Components/common/linkCTA';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const Swiper = dynamic(() =>
	import(
		/* webpackChunkName: 'CustomSwiper' */ '@headout/espeon/components/common/CustomSwiper'
	).then(module => module.Swiper),
);

const CategoriesAndSubCategories = forwardRef<
	HTMLDivElement,
	ICategoriesAndSubCategoriesProps
>(
	(
		{
			categoriesAndSubcategories,
			className,
			city,
			isMobile,
			trackClick,
			showRevampedCityPage,
		},
		ref,
	) => {
		const initialCategory = useMemo(
			() => Array.from(categoriesAndSubcategories.keys())[0],
			[categoriesAndSubcategories],
		);
		const categoryAndSubcategoryArray = useMemo(
			() => Array.from(categoriesAndSubcategories.values()),
			[categoriesAndSubcategories],
		);
		const [activeCategory, setActiveCategory] = useState(initialCategory);

		const trackClickCategory = (name: string) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_TAB,
				[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
			});
		};

		const changeActiveCategory = (id: number) => {
			setActiveCategory(id);
		};

		const getCategoryTabs = (): React.ReactNode[] => {
			const lastIndex = categoryAndSubcategoryArray.length - 1;

			return categoryAndSubcategoryArray.map(
				({ entityDetails }, index) => {
					const { id, actualName, heading, name } = entityDetails;
					const catIcon = getEntityIcon({
						entityId: id,
						isCategory: true,
					});
					const onClick: MouseEventHandler<HTMLLIElement> = () => {
						trackClickCategory(actualName as string);
						changeActiveCategory(+id);
					};
					const title = city ? heading : name;

					return (
						<Tab
							$isActive={activeCategory === id}
							onClick={onClick}
							role='tab'
							aria-selected={
								activeCategory === id ? 'true' : 'false'
							}
							key={id}
							$isLast={index === lastIndex}
							$isFirst={index === 0}
							className={classNames({
								'first-cat-tab': index === 0,
								[css({
									marginLeft: '1.5rem',
								})]: index === 0 && isMobile,
							})}
						>
							<TabContentContainer>
								<Box
									marginRight={'space.4'}
									color={
										activeCategory === id
											? 'semantic.icon.primary'
											: 'semantic.icon.grey.1'
									}
								>
									<Icon
										svg={catIcon}
										width={isMobile ? 14 : 18}
										height={isMobile ? 14 : 18}
										ariaLabel={title!}
									/>
								</Box>
								<span className='categoryText'>{title}</span>
								<Conditional if={activeCategory === id}>
									<TabHighlight />
								</Conditional>
							</TabContentContainer>
						</Tab>
					);
				},
			);
		};

		if (!categoriesAndSubcategories.size || !activeCategory) return null;

		return (
			<HorizontalTabSection className={className} ref={ref}>
				<Box
					marginInline={
						isMobile && !showRevampedCityPage ? '-space.24' : '0'
					}
				>
					<Swiper
						slideWidth='variable'
						showBlurNearEdges
						nextPrevControls={isMobile ? 'hide' : 'show'}
						nextPrevControlSize='small'
						nextPrevControlPosX='0.3rem'
						isMobile={isMobile}
					>
						{getCategoryTabs()}
					</Swiper>
				</Box>
				{categoriesAndSubcategories.size &&
					Array.from(categoriesAndSubcategories.values()).map(
						({ subCategories, entityDetails }) => {
							const {
								id: categoryId,
								name,
								as,
								actualName,
								heading,
							} = entityDetails;

							const viewAllText = city
								? strings.formatString(
										strings.BROWSE_BY_THEMES
											.VIEW_ALL_CATEGORY,
										heading,
								  )
								: strings.formatString(
										strings.BROWSE_BY_THEMES
											.VIEW_ALL_CATEGORY,
										name,
								  );

							return (
								<SubCategoriesContainer
									$isActive={activeCategory === categoryId}
									key={`sub_cat_${categoryId}`}
								>
									{subCategories &&
										subCategories.map(
											({
												name,
												id,
												as,
												actualName,
												heading,
											}) => {
												const subCatIcon =
													getEntityIcon({
														entityId: id,
														isCategory: false,
													});

												const subCategoryText = city
													? heading
													: name;

												return (
													<StyledSubCategoryLinkCTA
														key={as}
													>
														<LinkCTA
															as='anchor'
															href={as!}
															text={
																subCategoryText!
															}
															underline
															onClick={() => {
																trackClick?.({
																	name: actualName,
																});
															}}
															size={
																isMobile
																	? 'regular'
																	: 'medium'
															}
															leadingIcon={
																<Icon
																	svg={
																		subCatIcon
																	}
																	height={
																		isMobile
																			? ''
																			: 16
																	}
																	width={
																		isMobile
																			? 12
																			: 16
																	}
																/>
															}
															className={
																isMobile
																	? catTextStyles
																	: ''
															}
														/>
													</StyledSubCategoryLinkCTA>
												);
											},
										)}
									<LinkCTA
										as='anchor'
										href={as!}
										text={viewAllText}
										underline
										onClick={() => {
											trackClick?.({
												name: actualName,
											});
										}}
										size={isMobile ? 'regular' : 'medium'}
										className={
											isMobile ? catTextStyles : ''
										}
									/>
								</SubCategoriesContainer>
							);
						},
					)}
			</HorizontalTabSection>
		);
	},
);

CategoriesAndSubCategories.displayName = 'CategoriesAndSubCategories';

export default CategoriesAndSubCategories;
