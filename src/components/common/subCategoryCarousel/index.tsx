import type { FC } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import classNames from 'classnames';

import {
	Swiper,
	type TSwiperRefActions,
} from '@headout/espeon/components/common/CustomSwiper';
import { getIconName } from '@headout/onix/web/utils/index';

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
	mobileSubCategorySlidesWrapperOverrideStyles,
	SubCategoryCardContainer,
	SubCategoryCarouselContainer,
	SubCategoryCarouselWrapper,
} from 'Components/common/subCategoryCarousel/styles';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getCategoriesAndSubCategoriesInfo,
	getSubCategoriesInfoByCategoryId,
} from 'Utils/categoryUtils';
import { getCategoryIconUrl } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCurrentLanguageCode,
	getSubCategoryFiltersDataByCategoryId,
} from 'Utils/stateUtils';
import { getApiString, getUrlSlugByLang } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ALL_SUB_CATEGORIES, DEFAULT_LANG } from 'Constants/constants';

import { DWEB_TOP_THRESHOLD, MWEB_TOP_THRESHOLD } from './constants';

let isAutoScrolled = false;
const SubCategoryCarousel: FC<
	React.PropsWithChildren<TSubCategoryCarouselElementProps>
> = ({
	selectedCategoryId,
	isSubCategoryPage,
	subCategoryId,
	categoriesAndSubCategoriesInfo,
	onTabClick,
	useAsLink = false,
	variant = SubCategoryCarouselTabVariant.DEFAULT,
	trackSectionIntersection,
	sectionIdPrefix = 'subCategory',
	sticky,
	topOffset = 0,
	onAllTabClick,
	isTicketCategoryPage,
	categoryUrlSlugs,
	resetTopThreshold = 0,
}) => {
	const intl = useIntlAdapter();
	const isDesktop = PlatformUtils.isDesktop();
	const observerRef = useRef<IntersectionObserver>();
	const scrollEventRef = useRef<NodeJS.Timeout>();
	const swiperRef = useRef<TSwiperRefActions | null>(null);
	const containerRef = useRef<HTMLDivElement | null>(null);
	const lang = useAppSelector(state => getCurrentLanguageCode(state));
	const langSlugKey = getApiString(lang) || getApiString(DEFAULT_LANG);
	const ticketSubCategoryData: TCategoriesAndSubCategoriesInfoItem[] =
		useAppSelector(state =>
			getSubCategoryFiltersDataByCategoryId(
				state,
				Number(selectedCategoryId),
				true,
			).map(({ name, displayName, id, urlSlugs }) => {
				return {
					name: displayName,
					actualName: name,
					isCategory: false,
					id: id.toString(),
					as: urlSlugs?.[langSlugKey],
				};
			}),
		);

	const categoryUrlAsPath = useMemo(() => {
		return getUrlSlugByLang({
			urlSlugs: categoryUrlSlugs,
			lang,
		});
	}, [categoryUrlSlugs, lang]);

	const subCategoriesInfo = useMemo<TCategoriesAndSubCategoriesInfoItem[]>(
		() =>
			isTicketCategoryPage
				? [
						{
							name: intl.t('CATEGORY_PAGE.ALL'),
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
				  ).map(subCategory =>
						subCategory.id === ALL_SUB_CATEGORIES
							? {
									...subCategory,
									name: intl.t('CATEGORY_PAGE.ALL'),
							  }
							: subCategory,
				  ),
		[
			intl,
			isTicketCategoryPage,
			categoryUrlAsPath,
			ticketSubCategoryData,
			categoriesAndSubCategoriesInfo,
			selectedCategoryId,
		],
	);
	const [activeTab, setActiveTab] = useState<string | null>(null);
	const [hasBoxShadow, setHasBoxShadow] = useState(false);

	const getSectionId = (id: string) => {
		return `${sectionIdPrefix}-${id}`;
	};

	const registerIntersectionObserver = useCallback(() => {
		const observerOptions = {
			root: null,
			rootMargin: `-${topOffset}px 0px ${
				isDesktop ? '-70%' : '-65%'
			} 0px`,
			threshold: isDesktop ? 0 : 0.3,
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

	const handleScroll = () => {
		if (scrollEventRef?.current) {
			clearTimeout(scrollEventRef.current);
		}
		scrollEventRef.current = setTimeout(() => {
			isAutoScrolled = false;
		}, 100);
		if (window.scrollY <= resetTopThreshold && trackSectionIntersection) {
			const sectionId = getSectionId(subCategoriesInfo[0].id);
			if (activeTab !== sectionId) {
				setActiveTab(sectionId);
			}
		}
		const elem = containerRef.current;
		if (elem) {
			const { top } = elem.getBoundingClientRect();
			const threshold = isDesktop
				? DWEB_TOP_THRESHOLD
				: MWEB_TOP_THRESHOLD;

			if (top <= threshold) {
				setHasBoxShadow(true);
			} else {
				setHasBoxShadow(false);
			}
		}
	};

	useEffect(() => {
		window.addEventListener('scroll', handleScroll);

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, [resetTopThreshold]);

	useEffect(() => {
		if (trackSectionIntersection) {
			registerIntersectionObserver();
		}
	}, [registerIntersectionObserver, trackSectionIntersection]);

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
	useEffect(() => {
		//slide to active index on mount
		computeActiveTab();
	}, [subCategoryId]);

	useEffect(() => {
		//slide to active index on change of activeTab
		const activeIndex = subCategoriesInfo.findIndex(({ id }) => {
			return getSectionId(id.toString()) === activeTab;
		});
		if (activeIndex >= 0)
			swiperRef.current?.scrollToSlide?.(
				isDesktop
					? activeIndex > 0
						? activeIndex - 1
						: activeIndex
					: activeIndex,
			);
	}, [activeTab]);

	const subCollectionCards = subCategoriesInfo.map((subCategory, index) => {
		const { as, id } = subCategory;

		return (
			<LinkContainer
				key={id}
				$variant={variant}
				$isFirst={index === 0}
				id={`subCategoryCarouselTab-${getSectionId(id)}`}
			>
				<SubCategoryCarouselTab
					subCategory={subCategory}
					useAsLink={useAsLink}
					onTabClick={onTabClick}
					variant={variant}
					activeTab={activeTab}
					setActiveTab={setActiveTab}
					getSectionId={getSectionId}
					onAllTabClick={onAllTabClick}
					rank={index + 1}
					url={as}
				/>
			</LinkContainer>
		);
	});

	const containerClass = classNames({
		'cities-list-v2-scroll-wrapper': true,
	});

	return (
		<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
			<SubCategoryCarouselWrapper
				$sticky={sticky}
				ref={containerRef}
				$hasBoxShadow={hasBoxShadow}
			>
				<SubCategoryCarouselContainer
					$variant={variant}
					className={containerClass}
					$sticky={sticky}
				>
					<Swiper
						slideWidth='variable'
						showBlurNearEdges
						nextPrevControls='show'
						nextPrevControlPosX='0px'
						nextPrevControlSize='medium'
						swiperRef={swiperRef}
						isMobile={false}
					>
						{subCollectionCards}
					</Swiper>
				</SubCategoryCarouselContainer>
			</SubCategoryCarouselWrapper>
			<SubCategoryCarouselWrapper
				$sticky={sticky}
				$hasBoxShadow={hasBoxShadow}
				ref={containerRef}
			>
				<MobileSubCategoryCarouselContainer $variant={variant}>
					<Swiper
						slideLeftMargin={16}
						slideWidth='variable'
						showBlurNearEdges
						nextPrevControls='hide'
						swiperRef={swiperRef}
						isMobile
						wrapperOverrideStyles={
							mobileSubCategorySlidesWrapperOverrideStyles
						}
					>
						{subCollectionCards}
					</Swiper>
				</MobileSubCategoryCarouselContainer>
			</SubCategoryCarouselWrapper>
		</RenderOneOf>
	);
};

const SubCategoryCarouselTab = ({
	useAsLink = false,
	onTabClick,
	subCategory,
	variant,
	activeTab,
	setActiveTab,
	getSectionId,
	onAllTabClick,
	rank,
	url,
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
		if (!useAsLink) {
			setActiveTab(getSectionId(id));
			isAutoScrolled = true;
			e.preventDefault();
			if (id === ALL_SUB_CATEGORIES && onAllTabClick) {
				onAllTabClick(subCategory, rank);
			} else {
				onTabClick?.(subCategory, rank);
			}
		} else {
			// The <Link> handles navigation; a second router.push here caused a
			// double navigation (two GSSP fetches) that intermittently left the
			// destination mounted with empty props.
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
			as={useAsLink ? 'div' : 'tab'}
			$svgUrl={getCategoryIconUrl({ entityId: id })}
			onClick={e => handleTabClick(e, subCategory)}
			$variant={variant}
		>
			{id !== ALL_SUB_CATEGORIES && (
				<CategorySubCategoryIcon
					isActive={isSelected}
					isCategory={false}
					iconName={getIconName({
						subcategoryId: id,
					})}
					name={name}
					className='sub-category-icon'
				/>
			)}
			<RenderOneOf positionalConditions={[!useAsLink, useAsLink]}>
				<LSpan className={'sub-category-name'}>{name}</LSpan>
				<Link prefetch={true} href={url!} aria-label={name}>
					<LSpan className={'sub-category-name'}>{name}</LSpan>
				</Link>
			</RenderOneOf>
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

const ConnectedSubCategoryCarousel = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<SubCategoryCarousel
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
};

export default ConnectedSubCategoryCarousel;
