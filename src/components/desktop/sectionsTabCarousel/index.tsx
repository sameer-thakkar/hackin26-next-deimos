import React, { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import { getIconName } from '@headout/onix/web/utils/index';
import { cx } from '@headout/pixie/css';

import CategorySubCategoryIcon from 'Components/common/categoriesAndSubCategories/categorySubCategoryIcon';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DynamicWidthContentCarousel from 'Components/desktop/dynamicWidthContentCarousel';
import type {
	SectionTabInfo,
	SectionTabsCarouselProps,
} from 'Components/desktop/sectionsTabCarousel/interface';
import {
	SectionsCardCarousel,
	SectionsListItem,
	SectionsTabCarouselContainer,
} from 'Components/desktop/sectionsTabCarousel/styles';

import { getSectionContainerId } from 'Utils/cityUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import { TOP_THRESHOLD } from './constants';

let isAutoScrolled = false;

const SectionsTabCarousel: React.FC<
	React.PropsWithChildren<SectionTabsCarouselProps>
> = ({
	sectionTabInfos,
	topOffset = 0,
	onOverrideLazyload,
	isOnCollectionsPage,
	resetAtTop,
	bgColor,
	onSectionTabClick: onSectionTabClickFromProps,
	showIcons = true,
	wrapperClassName = '',
	hide = false,
}) => {
	const sectionObserver = useRef<IntersectionObserver | null>(null);
	const scrollEventRef = useRef<NodeJS.Timeout | null>(null);
	const sectionsTabCarouselContainerRef = useRef<HTMLDivElement | null>(null);

	const [innerWrapperWidth, setInnerWrapperWidth] = useState(0);
	const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
	const [isTabCarouselSticking, setIsTabCarouselSticking] =
		useState<boolean>(false);
	const [hasBoxShadow, setHasBoxShadow] = useState(false);

	const handleSectionIntersection: IntersectionObserverCallback = useCallback(
		entries => {
			const firstSection = sectionTabInfos.find(({ lazyContainerId }) =>
				entries.some(
					({ isIntersecting, target }) =>
						target.id === lazyContainerId && isIntersecting,
				),
			);

			if (firstSection && !isAutoScrolled) {
				entries.forEach(({ isIntersecting, target }) => {
					if (
						activeSectionId !== target.id &&
						isIntersecting &&
						firstSection.lazyContainerId === target.id
					) {
						setActiveSectionId(target.id);
					}
				});
			}
		},
		[activeSectionId, sectionTabInfos],
	);

	const handleScroll = () => {
		if (scrollEventRef.current) {
			clearTimeout(scrollEventRef.current);
		}

		scrollEventRef.current = setTimeout(() => {
			isAutoScrolled = false;
		}, 100);

		if (
			sectionsTabCarouselContainerRef.current &&
			sectionsTabCarouselContainerRef.current.getBoundingClientRect()
				?.top <= 128
		)
			setIsTabCarouselSticking(true);
		else setIsTabCarouselSticking(false);

		if (resetAtTop && !window.scrollY) setActiveSectionId(null);

		const elem = sectionsTabCarouselContainerRef.current;
		if (elem) {
			const { top } = elem.getBoundingClientRect();

			if (top <= TOP_THRESHOLD) {
				setHasBoxShadow(true);
			} else {
				setHasBoxShadow(false);
			}
		}
	};

	const registerScrollObserver = useCallback(() => {
		sectionObserver.current = new IntersectionObserver(
			handleSectionIntersection,
			{
				root: null,
				rootMargin: `-${topOffset}px 0px -65% 0px`,
				threshold: 0,
			},
		);

		sectionTabInfos.forEach(sectionInfo => {
			const { lazyContainerId } = sectionInfo;
			const element = document.getElementById(lazyContainerId);

			if (element) {
				sectionObserver.current?.observe(element);
			}
		});
	}, [sectionTabInfos, topOffset]);

	const onSectionTabClick = async (
		sectionTabInfo: SectionTabInfo,
		index: number,
	) => {
		const { lazyContainerId } = sectionTabInfo;
		await onOverrideLazyload?.();
		const target = document.getElementById(lazyContainerId);
		if (target) {
			const rect = target.getBoundingClientRect();
			const scrollPosition = window.scrollY + rect.top - topOffset;
			isAutoScrolled = true;
			window.scrollTo({
				top: scrollPosition,
				behavior: 'smooth',
			});
			setActiveSectionId(target.id);
		}

		onSectionTabClickFromProps?.({ sectionTabInfo, index });
	};

	useEffect(() => {
		registerScrollObserver();

		return () => {
			sectionObserver.current?.disconnect();
		};
	}, [sectionTabInfos, registerScrollObserver]);

	useEffect(() => {
		setInnerWrapperWidth(
			(
				document.querySelector(
					'.sub-category-carousel-wrapper',
				) as HTMLDivElement
			)?.offsetWidth ?? 0,
		);

		window.addEventListener('scroll', handleScroll);

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, []);

	const isCardsArrowsRequired = innerWrapperWidth > 1200;

	const sectionTabCards = sectionTabInfos.map((sectionTab, index) => {
		const {
			title,
			type,
			entityId,
			isCategory,
			lazyContainerId,
			icon: sectionIcon,
		} = sectionTab;
		const id = getSectionContainerId({ type, title, suffix: '_tabs' });
		const isSelected = activeSectionId === lazyContainerId;
		const subCategoryCardClass = classNames({
			selected: isSelected,
		});

		const Icon = sectionIcon ? (
			sectionIcon
		) : (
			<CategorySubCategoryIcon
				isActive={isSelected}
				name={title}
				className={'sub-category-icon'}
				iconName={getIconName(
					isCategory
						? { categoryId: entityId! }
						: { subcategoryId: entityId! },
				)}
			/>
		);

		return (
			<SectionsListItem key={id}>
				<SectionsCardCarousel
					className={subCategoryCardClass}
					key={id}
					id={id}
					onClick={() => onSectionTabClick(sectionTab, index)}
					categoryName={title}
					$hasSectionIcon={!!sectionIcon}
				>
					<Conditional if={showIcons}>{Icon}</Conditional>
					<LSpan className={'sub-category-name'}>{title}</LSpan>
				</SectionsCardCarousel>
			</SectionsListItem>
		);
	});

	const settings = {
		className: 'cities-card-list',
		innerWrapperClassName: 'sub-category-carousel-wrapper',
		isSubCategoryCarousel: true,
		isCardsArrowsRequired: isCardsArrowsRequired,
		trackMovement: true,
		section: ANALYTICS_EVENTS.CITY_PAGE.CATEGORY_TABS,
	};

	const containerClass = cx(
		'horizontal-scroll-wrapper',
		!isCardsArrowsRequired && 'no-arrow-button-city-search',
		'sections-tab-container',
		isTabCarouselSticking && 'show-shadow',
		wrapperClassName,
		hide && 'hide-section-tabs',
	);

	return (
		<SectionsTabCarouselContainer
			ref={sectionsTabCarouselContainerRef}
			isOnCollectionsPage={isOnCollectionsPage}
			className={containerClass}
			$bgColor={bgColor}
		>
			<DynamicWidthContentCarousel {...settings}>
				{sectionTabCards}
			</DynamicWidthContentCarousel>
		</SectionsTabCarouselContainer>
	);
};

export default SectionsTabCarousel;
