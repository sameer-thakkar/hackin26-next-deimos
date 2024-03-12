import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import classNames from 'classnames';

import CategorySubCategoryIcon from 'Components/common/categoriesAndSubCategories/categorySubCategoryIcon';
import type { TCategoriesAndSubCategoriesInfoItem } from 'Components/common/categoriesAndSubCategories/interface';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RenderOneOf from 'Components/common/renderOneOf';
import type {
	TSubCategoryCarouselElementProps,
	TSubCategoryCarouselTabProps,
} from 'Components/common/subCategoryCarousel/interface';
import { SubCategoryCarouselTabVariant } from 'Components/common/subCategoryCarousel/interface';
import {
	LinkContainer,
	MobileSubCategoryCarouselContainer,
	SubCategoryCardContainer,
	SubCategoryCarouselContainer,
	SubCategoryCarouselWrapper,
} from 'Components/common/subCategoryCarousel/styles';

import {
	getCategoriesAndSubCategoriesInfo,
	getCategoryUrlAsPath,
	getSubCategoriesInfoByCategoryId,
} from 'Utils/collectionsUtils';
import { getCategoryIconUrl } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCurrentLanguageCode,
	getSubCategoryFiltersDataByCategoryId,
} from 'Utils/stateUtils';

import { ALL_SUB_CATEGORIES } from 'Constants/constants';
import { strings } from 'Constants/strings';

const DynamicWidthContentCarousel = dynamic(
	() => import('Components/desktop/dynamicWidthContentCarousel'),
);

let isAutoScrolled = false;
const SubCategoryCarousel: FC<TSubCategoryCarouselElementProps> = ({
	selectedCategoryId,
	isSubCategoryPage,
	subCategoryId,
	categoriesAndSubCategoriesInfo,
	onTabClick,
	useCustomTabClickHandler,
	variant = SubCategoryCarouselTabVariant.DEFAULT,
	trackSectionIntersection,
	sectionIdPrefix = 'subCategory',
	sticky,
	topOffset = 0,
	onAllTabClick,
	scrollAllInView,
	isTicketCategoryPage,
	categoryUrlSlugs,
	autoScrollToActiveTab,
	resetTopThreshold = 0,
}) => {
	const isDesktop = PlatformUtils.isDesktop();
	const observerRef = useRef<IntersectionObserver>();
	const scrollEventRef = useRef<NodeJS.Timeout>();
	const mobCarouselWrapperRef = useRef<HTMLDivElement>(null);
	const lang = useSelector(state => getCurrentLanguageCode(state));
	const ticketSubCategoryData: TCategoriesAndSubCategoriesInfoItem[] =
		useSelector(state =>
			getSubCategoryFiltersDataByCategoryId(
				state,
				Number(selectedCategoryId),
				true,
			),
		).map(({ name, displayName, id, urlSlugs }) => {
			return {
				name: displayName,
				actualName: name,
				isCategory: false,
				id: id.toString(),
				as: urlSlugs[lang.toUpperCase()],
			};
		});

	const categoryUrlAsPath = getCategoryUrlAsPath({
		urlSlugs: categoryUrlSlugs,
		lang,
	});

	const subCategoriesInfo: TCategoriesAndSubCategoriesInfoItem[] =
		isTicketCategoryPage
			? [
					{
						name: strings.CATEGORY_PAGE.ALL,
						id: ALL_SUB_CATEGORIES,
						isCategory: false,
						actualName: '',
						as: categoryUrlAsPath,
					},
					...ticketSubCategoryData,
			  ]
			: getSubCategoriesInfoByCategoryId(
					categoriesAndSubCategoriesInfo!,
					selectedCategoryId,
			  );

	const [innerWrapperWidth, setInnerWrapperWidth] = useState(0);
	const [activeTab, setActiveTab] = useState<string | null>(null);
	const isCardsArrowsRequired = innerWrapperWidth > 894;

	const getSectionId = (id: string) => {
		return `${sectionIdPrefix}-${id}`;
	};

	const computeActiveTab = () => {
		subCategoriesInfo.forEach(({ id }) => {
			if (
				isSubCategoryPage
					? Number(id) === Number(subCategoryId)
					: id === ALL_SUB_CATEGORIES
			) {
				setActiveTab(getSectionId(id));
			}
		});
	};

	const handleScroll = () => {
		if (scrollEventRef?.current) {
			clearTimeout(scrollEventRef.current);
		}

		scrollEventRef.current = setTimeout(() => {
			isAutoScrolled = false;
		}, 100);

		if (window.scrollY <= resetTopThreshold && trackSectionIntersection) {
			const sectionId = getSectionId(subCategoriesInfo[0].id);
			setActiveTab(sectionId);
		}
	};

	const registerIntersectionObserver = useCallback(() => {
		const observerOptions = {
			root: null,
			rootMargin: `-${topOffset}px 0px ${
				isDesktop ? '-70%' : '-20%'
			} 0px`,
			threshold: 0,
		};

		observerRef.current = new IntersectionObserver(
			handleSectionIntersection,
			observerOptions,
		);
		subCategoriesInfo.forEach(({ id }) => {
			const target = document.getElementById(getSectionId(id.toString()));
			if (target) {
				observerRef.current?.observe(target);
			}
		});
	}, [subCategoriesInfo, topOffset, isDesktop]);

	const handleSectionIntersection: IntersectionObserverCallback = useCallback(
		entries => {
			const firstSection = (subCategoriesInfo as Array<any>).find(
				({ id }) =>
					entries.some(
						({ isIntersecting, target }) =>
							target.id === getSectionId(id.toString()) &&
							isIntersecting,
					),
			);
			if (firstSection && !isAutoScrolled) {
				entries.forEach(({ isIntersecting, target }) => {
					if (
						activeTab !== target.id &&
						isIntersecting &&
						getSectionId(firstSection.id.toString()) === target.id
					) {
						setActiveTab(target.id);
					}
				});
			}
		},
		[activeTab, subCategoriesInfo],
	);

	const calculateLeftOffset = (listItems: Element[], activeIndex: number) => {
		return listItems.slice(0, activeIndex).reduce((total, current) => {
			const tabWidth = current.getBoundingClientRect().width;
			return total + tabWidth;
		}, 0);
	};

	const calculateGap = (sectionTabGap: number, activeIndex: number) =>
		sectionTabGap * activeIndex;

	const scrollToActiveTab = (
		carouselRef: HTMLDivElement,
		carouselGap: number,
	) => {
		const activeIndex = subCategoriesInfo.findIndex(({ id }) => {
			return getSectionId(id.toString()) === activeTab;
		});
		const listItems = Array.from(
			document.querySelectorAll('.sub-category-filters-link'),
		);
		const leftOffset = calculateLeftOffset(listItems, activeIndex);
		const gap = calculateGap(carouselGap, activeIndex);
		if (!isDesktop) {
			carouselRef.scrollTo({
				left: leftOffset + gap,
				behavior: 'smooth',
			});
		} else {
			if (!activeIndex) carouselRef.style.left = `0px`;

			const carouselRect = carouselRef.getBoundingClientRect();
			const activeElement = document.getElementById(
				`subCategoryCarouselTab-subCategory-${subCategoriesInfo[activeIndex].id}`,
			);
			const activeElementRect = activeElement?.getBoundingClientRect();
			if (activeElementRect) {
				const isHorizontalInView =
					Math.abs(activeElementRect.left) >=
						Math.abs(carouselRect.left) &&
					Math.abs(activeElementRect.right) <=
						Math.abs(carouselRect.right);
				if (!isHorizontalInView) {
					let newLeft = -1 * (leftOffset + gap);
					if (newLeft !== 0) {
						newLeft += 50;
					}
					carouselRef.style.left = `${newLeft}px`;
				}
			}
		}
	};

	const getCarouselGap = () => {
		if (variant === SubCategoryCarouselTabVariant.DEFAULT && isDesktop)
			return 12;
		else if (
			variant === SubCategoryCarouselTabVariant.DEFAULT &&
			!isDesktop
		)
			return 8;
		else if (
			variant === SubCategoryCarouselTabVariant.UNDERLINED &&
			isDesktop
		)
			return 24;
		else return 20;
	};

	useEffect(() => {
		computeActiveTab();
	}, []);

	useEffect(() => {
		window.addEventListener('scroll', handleScroll);

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, [resetTopThreshold]);

	useEffect(() => {
		if (isDesktop) {
			setInnerWrapperWidth(
				(
					document.querySelector(
						'.sub-category-carousel-wrapper',
					) as any
				)?.offsetWidth,
			);
		}
	}, [isDesktop]);

	useEffect(() => {
		if (trackSectionIntersection) {
			registerIntersectionObserver();
		}
	}, [registerIntersectionObserver, trackSectionIntersection]);

	useEffect(() => {
		if (activeTab && autoScrollToActiveTab) {
			const carouselRef = isDesktop
				? (document.querySelector(
						'.sub-category-carousel-wrapper',
				  ) as HTMLDivElement)
				: mobCarouselWrapperRef.current;
			const carouselGap = getCarouselGap();

			if (carouselRef) {
				scrollToActiveTab(carouselRef, carouselGap);
			}
		}
	}, [activeTab]);

	const subCollectionCards = subCategoriesInfo.map((subCategory, index) => {
		const { as, id } = subCategory;

		return (
			<LinkContainer
				key={id}
				$variant={variant}
				id={`subCategoryCarouselTab-${getSectionId(id)}`}
			>
				<RenderOneOf
					positionalConditions={[
						!useCustomTabClickHandler,
						useCustomTabClickHandler,
					]}
				>
					<Link href={as} passHref>
						<a>
							<SubCategoryCarouselTab
								subCategory={subCategory}
								useCustomTabClickHandler={
									useCustomTabClickHandler
								}
								onTabClick={onTabClick}
								variant={variant}
								activeTab={activeTab}
								setActiveTab={setActiveTab}
								getSectionId={getSectionId}
								onAllTabClick={onAllTabClick}
								rank={index + 1}
							/>
						</a>
					</Link>
					<SubCategoryCarouselTab
						subCategory={subCategory}
						useCustomTabClickHandler={useCustomTabClickHandler}
						onTabClick={onTabClick}
						variant={variant}
						activeTab={activeTab}
						setActiveTab={setActiveTab}
						getSectionId={getSectionId}
						onAllTabClick={onAllTabClick}
						rank={index + 1}
					/>
				</RenderOneOf>
			</LinkContainer>
		);
	});

	const settings = {
		className: 'cities-card-list',
		innerWrapperClassName: 'sub-category-carousel-wrapper',
		isSubCategoryCarousel: true,
		scrollAllInView,
	};

	const containerClass = classNames({
		'horizontal-scroll-wrapper': true,
		'no-arrow-button-city-search': !isCardsArrowsRequired,
		'cities-list-v2-scroll-wrapper': true,
	});

	return (
		<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
			<SubCategoryCarouselWrapper $sticky={sticky}>
				<SubCategoryCarouselContainer
					$variant={variant}
					className={containerClass}
					$sticky={sticky}
				>
					<DynamicWidthContentCarousel {...settings}>
						{subCollectionCards}
					</DynamicWidthContentCarousel>
				</SubCategoryCarouselContainer>
			</SubCategoryCarouselWrapper>
			<SubCategoryCarouselWrapper $sticky={sticky}>
				<MobileSubCategoryCarouselContainer
					$variant={variant}
					className='sub-category-carousel-wrapper'
					ref={mobCarouselWrapperRef}
				>
					{subCollectionCards}
				</MobileSubCategoryCarouselContainer>
			</SubCategoryCarouselWrapper>
		</RenderOneOf>
	);
};

const SubCategoryCarouselTab = ({
	useCustomTabClickHandler,
	onTabClick,
	subCategory,
	variant,
	activeTab,
	setActiveTab,
	getSectionId,
	onAllTabClick,
	rank,
}: TSubCategoryCarouselTabProps) => {
	const { name, id } = subCategory;

	const isSelected = getSectionId(id) === activeTab;

	const subCategoryCardClass = classNames({
		'sub-category-filters-link': true,
		selected: isSelected,
	});

	const handleTabClick = (
		e: React.MouseEvent<HTMLDivElement, MouseEvent>,
		subCategory: TCategoriesAndSubCategoriesInfoItem,
	) => {
		if (useCustomTabClickHandler) {
			setActiveTab(getSectionId(id));
			isAutoScrolled = true;
			e.preventDefault();
			if (id === ALL_SUB_CATEGORIES && onAllTabClick) {
				onAllTabClick(subCategory, rank);
			} else {
				onTabClick?.(subCategory, rank);
			}
		} else {
			if (id === ALL_SUB_CATEGORIES && onAllTabClick) {
				onAllTabClick(subCategory, rank);
			} else {
				onTabClick?.(subCategory, rank);
			}
		}
	};

	return (
		<SubCategoryCardContainer
			className={subCategoryCardClass}
			as={useCustomTabClickHandler ? 'tab' : 'div'}
			$svgUrl={getCategoryIconUrl({ entityId: id })}
			onClick={e => handleTabClick(e, subCategory)}
			$variant={variant}
		>
			{id !== ALL_SUB_CATEGORIES && (
				<CategorySubCategoryIcon
					isActive={isSelected}
					isCategory={false}
					svgUrl={getCategoryIconUrl({
						entityId: id,
					})}
					name={name}
					className='sub-category-icon'
				/>
			)}
			<LSpan className={'sub-category-name'}>{name}</LSpan>
		</SubCategoryCardContainer>
	);
};

SubCategoryCarousel.defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
};

const mapStateToProps = (
	state: any,
	ownProps: TSubCategoryCarouselElementProps,
) => ({
	categoriesAndSubCategoriesInfo: getCategoriesAndSubCategoriesInfo(
		state,
		ownProps,
	),
});

export default connect(mapStateToProps)(SubCategoryCarousel);
