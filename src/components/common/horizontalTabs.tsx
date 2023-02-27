import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import Link from 'next/link';

import DynamicWidthContentCarousel from 'Components/desktop/dynamicWidthContentCarousel';
import RenderOneOf from 'Components/common/renderOneOf';

import { getCategoryIconUrl } from 'Utils/imageUtils';
import { trackEvent } from 'Utils/analytics';

import useOnScreen from 'Hooks/useOnScreen';

import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

import { strings } from 'Constants/strings';
import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

/* Styled Components */
const HorizontalTabSection = styled.div`
	margin-top: 3.2rem;
	margin-bottom: 1.2rem;

	.themeTabScroller {
		width: 100%;
		&::after {
			content: '';
			height: 0.1rem;
			width: 100%;
			position: absolute;
			bottom: 0;
			left: 0;
			background-color: ${colors.GREY_DS.G6};
		}
	}

	.arrow-button-list {
		width: 100%;
		transform: none;
	}

	.prev-button-wrapper {
		left: 0;

		&::before {
			left: 0;
			background: linear-gradient(
				90deg,
				white 25%,
				rgba(255, 255, 255, 0) 100%
			);
		}
	}

	.next-button-wrapper {
		right: 0;

		&::before {
			right: 0;
			background: linear-gradient(
				270deg,
				white 25%,
				rgba(255, 255, 255, 0) 100%
			);
		}
	}

	.prev-button-wrapper,
	.next-button-wrapper {
		top: 1.4rem;

		&::before {
			position: absolute;
			bottom: 0;
			height: 3.2rem;
			width: 18rem;
			content: '';
			z-index: 0;
			pointer-events: none;
		}
	}

	.prev-button,
	.next-button {
		height: 2.4rem;
		width: 2.4rem;
		top: 1.65rem;

		svg {
			height: 0.9rem;
		}
	}

	.prev-button {
		left: 0.8rem;
	}

	.next-button {
		right: 0.8rem;
	}

	@media (max-width: 768px) {
		margin-top: 2.4rem;
	}
`;

const TabSectionMobile = styled.div`
	width: 100%;
	position: relative;
	overflow-x: auto;
	display: flex;
	flex-direction: row;
	padding: 0 2.4rem;

	&::-webkit-scrollbar {
		display: none;
	}
`;

const Tab = styled.div<{ $isActive: boolean }>`
	z-index: 1;
	display: flex;
	flex-direction: row;
	flex-wrap: nowrap;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	transition: all 0.7s ease;
	padding-bottom: 1.2rem;
	position: relative;

	// LOGIC FOR OVERLAPPING UNDERLINE
	// BEGIN
	&::before {
		content: '';
		height: 0.1rem;
		width: calc(100% - 2.8rem);
		position: absolute;
		bottom: 0;
		left: 0;
		background-color: ${({ $isActive }) =>
			$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G6};
	}

	&:last-child {
		&::before {
			width: 100%;
		}
	}

	&:not(:last-child) {
		&::after {
			content: '';
			position: relative;
			height: 0.1rem;
			width: 2.8rem;
			padding-bottom: 0.3rem;
			bottom: -100%;
			border-bottom: 0.1rem solid ${colors.GREY_DS.G6};
		}
	}
	// END

	.categoryText {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

		flex: 1;
		width: max-content;
		color: ${({ $isActive }) => $isActive && colors.BRAND_COLORS.PURPS};
	}

	@media (max-width: 768px) {
		// LOGIC FOR OVERLAPPING UNDERLINE
		// BEGIN
		&::before {
			width: calc(100% - 2.4rem);
		}

		&:not(:last-child) {
			&::after {
				width: 2.4rem;
				bottom: -95%;
				padding-bottom: 0.9rem;
			}
		}
		// END

		.categoryText {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		}
	}
`;

const CategorySubCategoryIcon = styled.div<{
	$isActive?: boolean;
	$svgUrl: string;
	$isCategory?: boolean;
}>`
	flex-shrink: 1;
	background-color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
	mask: ${({ $svgUrl }) => `url("${$svgUrl}") no-repeat center / contain`};
	height: 2rem;
	width: 2rem;
	margin-right: ${({ $isCategory }) => ($isCategory ? 1.2 : 0.8)}rem;

	@media (max-width: 768px) {
		height: 1.6rem;
		width: 1.6rem;
		margin-right: 0.8rem;
	}
`;

const SubCategoriesContainer = styled.div<{
	$isActive?: boolean;
}>`
	margin-top: 2.4rem;
	width: 100%;
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	gap: 1.6rem 2.4rem;
	align-items: flex-start;
	justify-items: flex-start;
	grid-auto-flow: row;

	display: ${({ $isActive }) => !$isActive && 'none'};

	@media (max-width: 768px) {
		margin-top: 1.6rem;
		width: 100%;
		padding: 0 2.4rem;
		grid-template-columns: repeat(2, 1fr);
		gap: 1.6rem 2rem;
	}
`;

const SubCategory = styled.a`
	display: flex;
	flex-direction: row;
	flex-wrap: nowrap;
	align-items: center;
	justify-content: center;
	transition: all 0.7s ease;
	height: 2rem;
	max-width: calc((120rem - 2.4rem * 3) / 4);
	cursor: pointer;
	text-decoration: none;

	.subCategoryText {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		flex: 1;
		text-overflow: ellipsis;
		white-space: nowrap;
		overflow: hidden;
	}

	&:hover {
		.subCategoryText {
			color: ${colors.BRAND_COLORS.PURPS};
		}

		.subCategoryIcon {
			background-color: ${colors.BRAND_COLORS.PURPS};
		}
	}

	@media (max-width: 768px) {
		height: 1.6rem;
		max-width: calc((100vw - 2rem - 4.8rem) / 2);

		.subCategoryText {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			border-bottom: 0.1rem solid ${colors.GREY_DS.G2};
		}

		&:hover {
			.subCategoryText {
				border-bottom: 0.1rem solid ${colors.BRAND_COLORS.PURPS};
			}
		}
	}
`;

interface Props {
	categories: Array<any>;
	className: string;
	isMobile: boolean;
	city?: string;
}

type CategoriesAndSubCategoriesType = {
	entityDetails: any;
	subCategories: Array<any>;
};

type CategoriesAndSubCategoriesMap = Map<
	number,
	CategoriesAndSubCategoriesType
>;

const HorizontalTabs = ({ categories, className, city, isMobile }: Props) => {
	const ref = useRef<HTMLDivElement>();
	const isOnScreen = useOnScreen({ ref });
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);

	const [activeCategory, setActiveCategory] = useState<number>();
	const [categoriesAndSubCategories, setCategoriesAndSubCategories] =
		useState<CategoriesAndSubCategoriesMap>();

	useEffect(() => {
		const categoriesAndSubCategoriesMap: CategoriesAndSubCategoriesMap =
			new Map<number, CategoriesAndSubCategoriesType>();
		categories.forEach(category => {
			const { id, isCategory, categoryId } = category;
			if (isCategory) {
				categoriesAndSubCategoriesMap.set(id, {
					entityDetails: category,
					subCategories: [],
				});
			} else
				categoriesAndSubCategoriesMap
					.get(categoryId)
					.subCategories.push(category);
		});
		setActiveCategory(Array.from(categoriesAndSubCategoriesMap.keys())[0]);
		setCategoriesAndSubCategories(categoriesAndSubCategoriesMap);
	}, []);

	useEffect(() => {
		if (
			categoriesAndSubCategories &&
			activeCategory &&
			isOnScreen &&
			!isViewedEventTracked
		) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.VIDEO.BROWSE_BY_THEMES.VIEWED,
			});
			setIsViewedEventTracked(true);
		}
	}, [isOnScreen, categoriesAndSubCategories, activeCategory]);

	const trackClickCategory = (name: string) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.VIDEO.BROWSE_BY_THEMES.THEME_TAB,
			[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
		});
	};

	const trackClickSubCategory = (name: string) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.VIDEO.BROWSE_BY_THEMES.THEME_SELECTED,
			[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
		});
	};

	const changeActiveCategory = (id: number) => {
		setActiveCategory(id);
	};

	const getCategoryTabs = () =>
		Array.from(categoriesAndSubCategories.values()).map(
			({ entityDetails }) => {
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
				const onClick = () => {
					trackClickCategory(actualName);
					changeActiveCategory(id);
				};
				return (
					<Tab
						$isActive={activeCategory === id}
						onClick={onClick}
						title={title}
					>
						<CategorySubCategoryIcon
							$isActive={activeCategory === id}
							$svgUrl={svgUrl}
							$isCategory={true}
						/>
						<span className='categoryText'>{name}</span>
					</Tab>
				);
			},
		);

	if (!categoriesAndSubCategories || !activeCategory) return null;

	return (
		<HorizontalTabSection className={className} ref={ref}>
			<RenderOneOf positionalConditions={[isMobile, !isMobile]} noDefault>
				<TabSectionMobile>{getCategoryTabs()}</TabSectionMobile>
				<DynamicWidthContentCarousel scrollAllInView trackMovement>
					{getCategoryTabs()}
				</DynamicWidthContentCarousel>
			</RenderOneOf>
			{Array.from(categoriesAndSubCategories.values()).map(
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
								strings.BROWSE_BY_THEMES.VIEW_ALL_CATEGORY,
								name,
						  );

					return (
						<SubCategoriesContainer
							$isActive={activeCategory === categoryId}
						>
							{subCategories.map(
								({ name, id, as, href, actualName }) => {
									const svgUrl = getCategoryIconUrl({
										entityId: id,
										isCategory: false,
									});

									const subCategoryText = city
										? strings.formatString(
												strings.BROWSE_BY_THEMES
													.CATEGORY_SUB_IN_CITY,
												name,
												city,
										  )
										: name;

									return (
										<Link href={href} as={as} passHref>
											<SubCategory
												title={subCategoryText}
												onClick={() =>
													trackClickSubCategory(
														actualName,
													)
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
							<Link href={href} as={as} passHref>
								<SubCategory
									title={viewAllText}
									onClick={() =>
										trackClickSubCategory(actualName)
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
};

export default HorizontalTabs;
