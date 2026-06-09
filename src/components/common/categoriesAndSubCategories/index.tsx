import type { MouseEventHandler } from 'react';
import React, { forwardRef, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';

import { Box, Icon, Text } from '@headout/eevee';
import { getIconName } from '@headout/onix/web/utils/index';

import type { ICategoriesAndSubCategoriesProps } from 'Components/common/categoriesAndSubCategories/interface';
import {
	categorySwiperWrapperOverride,
	catTextStyles,
	HorizontalTabSection,
	StyledSubCategoryLinkCTA,
	SubCategoriesContainer,
	Tab,
	TabHighlight,
} from 'Components/common/categoriesAndSubCategories/style';
import Conditional from 'Components/common/conditional';
import LinkCTA from 'Components/common/linkCTA';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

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
			subcategoryContainerClassName,
		},
		ref,
	) => {
		const intl = useIntlAdapter();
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

		const handleKeyDown = (
			event: React.KeyboardEvent,
			categoryId: number,
		) => {
			const currentIndex = categoryAndSubcategoryArray.findIndex(
				({ entityDetails }) => entityDetails.id === categoryId,
			);
			let nextIndex = currentIndex;

			switch (event.key) {
				case 'ArrowLeft':
					event.preventDefault();
					nextIndex =
						(currentIndex -
							1 +
							categoryAndSubcategoryArray.length) %
						categoryAndSubcategoryArray.length;
					break;
				case 'ArrowRight':
					event.preventDefault();
					nextIndex =
						(currentIndex + 1) % categoryAndSubcategoryArray.length;
					break;
				case 'Home':
					event.preventDefault();
					nextIndex = 0;
					break;
				case 'End':
					event.preventDefault();
					nextIndex = categoryAndSubcategoryArray.length - 1;
					break;
				case 'Enter':
				case ' ': // Space key
					event.preventDefault();
					const { entityDetails } =
						categoryAndSubcategoryArray[currentIndex];
					trackClickCategory(entityDetails.actualName as string);
					changeActiveCategory(+entityDetails.id);
					return;
				default:
					return;
			}

			// Focus and activate the next tab
			const nextTab = categoryAndSubcategoryArray[nextIndex];
			if (nextTab) {
				const { entityDetails } = nextTab;
				trackClickCategory(entityDetails.actualName as string);
				changeActiveCategory(+entityDetails.id);

				// Focus the next tab element
				setTimeout(() => {
					const nextTabElement = document.querySelector(
						`[data-tab-id="${entityDetails.id}"]`,
					) as HTMLElement;
					if (nextTabElement) {
						nextTabElement.focus();
					}
				}, 0);
			}
		};

		const getCategoryTabs = (): React.ReactNode[] => {
			const lastIndex = categoryAndSubcategoryArray.length - 1;

			return categoryAndSubcategoryArray.map(
				({ entityDetails }, index) => {
					const { id, actualName, heading, name } = entityDetails;
					const catIconName = getIconName({ categoryId: id });
					const onClick: MouseEventHandler<
						HTMLButtonElement
					> = () => {
						trackClickCategory(actualName as string);
						changeActiveCategory(+id);
					};
					const title = city ? heading : name;
					const isActive = activeCategory === id;
					const tabPanelId = `tabpanel-${id}`;

					return (
						<Tab
							$isActive={isActive}
							onClick={onClick}
							onKeyDown={event => handleKeyDown(event, +id)}
							role='tab'
							aria-selected={isActive}
							aria-controls={tabPanelId}
							id={`tab-${id}`}
							tabIndex={0}
							data-tab-id={id}
							key={id}
							$isLast={index === lastIndex}
							$isFirst={index === 0}
							aria-label={`${title} category`}
						>
							<Box
								marginRight={'space.4'}
								color={
									isActive
										? 'semantic.icon.primary'
										: 'semantic.icon.grey.1'
								}
							>
								<Icon
									iconName={catIconName}
									width={isMobile ? 14 : 18}
									height={isMobile ? 14 : 18}
									ariaLabel=''
								/>
							</Box>
							<Text
								as='span'
								className='categoryText'
								aria-hidden='true'
							>
								{title}
							</Text>
							<Conditional if={isActive}>
								<TabHighlight />
							</Conditional>
						</Tab>
					);
				},
			);
		};

		if (!categoriesAndSubcategories.size || !activeCategory) return null;

		return (
			<HorizontalTabSection className={className} ref={ref}>
				<div className='category-tabs-container'>
					<Swiper
						slideWidth='variable'
						showBlurNearEdges
						nextPrevControls={isMobile ? 'hide' : 'show'}
						nextPrevControlSize='small'
						nextPrevControlPosX='0.3rem'
						isMobile={isMobile}
						slideFocusable={false}
						hideFromFocusOrder
						role='tablist'
						ariaRoleDescription=''
						ariaLabel='Browse themes'
						wrapperOverrideStyles={categorySwiperWrapperOverride}
					>
						{getCategoryTabs()}
					</Swiper>
					<div className='category-tabs-container-horizontal-line' />
				</div>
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
								? intl.formatMessage(
										'BROWSE_BY_THEMES.VIEW_ALL_CATEGORY', // @ts-ignore-next-line. To be fixed by the code owner
										heading,
								  )
								: intl.formatMessage(
										'BROWSE_BY_THEMES.VIEW_ALL_CATEGORY', // @ts-ignore-next-line. To be fixed by the code owner
										name,
								  );

							return (
								<SubCategoriesContainer
									className={subcategoryContainerClassName}
									$isActive={activeCategory === categoryId}
									role='tabpanel'
									id={`tabpanel-${categoryId}`}
									aria-labelledby={`tab-${categoryId}`}
									key={`sub_cat_${categoryId}`}
								>
									{subCategories &&
										subCategories.map(
											({
												name,
												id,
												as,
												href,
												actualName,
												heading,
											}) => {
												const subCatIconName =
													getIconName({
														subcategoryId: id,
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
															href={href || as!}
															nextAs={
																href
																	? as
																	: undefined
															}
															prefetch={true}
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
																	iconName={
																		subCatIconName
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
										href={entityDetails.href || as!}
										nextAs={
											entityDetails.href ? as : undefined
										}
										prefetch={true}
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
