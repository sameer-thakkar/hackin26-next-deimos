import { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import { getIconName } from '@headout/onix/web/utils/index';

import CategorySubCategoryIcon from 'Components/common/categoriesAndSubCategories/categorySubCategoryIcon';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import type { SectionTabInfo } from 'Components/desktop/sectionsTabCarousel/interface';

import { getSectionContainerId } from 'Utils/cityUtils';

import { TOP_THRESHOLD } from './constants';
import {
	SectionsTabCarouselContainer,
	SubCategoryCardContainer,
} from './styles';
import { type TSectionTabsCarouselProps } from './types';

const SectionsTabCarousel = ({
	showIcons = true,
	onOverrideLazyload,
	onSectionTabClick: onSectionTabClickFromProps,
	sectionTabsInfo = [],
	topOffset = 0,
	resetAtTop = false,
	intersectionObserverOptions = {},
	wrapperClassName = '',
	hide = false,
}: TSectionTabsCarouselProps) => {
	const selfRef = useRef<HTMLDivElement | null>(null);
	const sectionObserver = useRef<IntersectionObserver | null>(null);
	const isAutoScrolled = useRef(false);
	const scrollEventRef = useRef<NodeJS.Timeout | null>(null);
	const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
	const [hasBoxShadow, setHasBoxShadow] = useState(false);

	const handleScroll = () => {
		if (scrollEventRef.current) {
			clearTimeout(scrollEventRef.current);
		}

		scrollEventRef.current = setTimeout(() => {
			isAutoScrolled.current = false;
		}, 100);

		if (resetAtTop && !window.scrollY) setActiveSectionId(null);

		const elem = selfRef.current;
		if (elem) {
			const { top } = elem.getBoundingClientRect();

			if (top <= TOP_THRESHOLD) {
				setHasBoxShadow(true);
			} else {
				setHasBoxShadow(false);
			}
		}
	};

	const handleSectionIntersection: IntersectionObserverCallback = useCallback(
		entries => {
			const firstSection = sectionTabsInfo.find(({ lazyContainerId }) =>
				entries.some(
					({ isIntersecting, target }) =>
						target.id === lazyContainerId && isIntersecting,
				),
			);

			if (firstSection && !isAutoScrolled.current) {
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
		[activeSectionId, sectionTabsInfo],
	);

	const registerScrollObserver = useCallback(() => {
		sectionObserver.current = new IntersectionObserver(
			handleSectionIntersection,
			{
				root: null,
				rootMargin: `-${topOffset}px 0px -65% 0px`,
				threshold: 0.3,
				...intersectionObserverOptions,
			},
		);

		sectionTabsInfo?.forEach(sectionInfo => {
			const { lazyContainerId } = sectionInfo;
			const element = document.getElementById(lazyContainerId);

			if (element) {
				sectionObserver.current?.observe(element);
			}
		});
	}, [sectionTabsInfo, topOffset]);

	const scrollToTabByLazyContainerId = (id: string) => {
		const container = getSectionTabInfoByContainerId(id);
		if (container) {
			const { type, title } = container;
			const tabId = getSectionContainerId({
				type,
				title,
				suffix: '_tabs',
			});
			const element = document.getElementById(tabId);
			if (element) {
				selfRef.current?.scrollTo({
					top: 0,
					left: element.offsetLeft - 20,
					behavior: 'smooth',
				});
			}
		}
	};

	const getSectionTabInfoByContainerId = (containerId: string) => {
		return sectionTabsInfo.find(
			({ lazyContainerId }) => lazyContainerId === containerId,
		);
	};

	useEffect(() => {
		registerScrollObserver();

		return () => {
			sectionObserver.current?.disconnect();
		};
	}, [sectionTabsInfo, registerScrollObserver]);

	useEffect(() => {
		window.addEventListener('scroll', handleScroll);

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, []);

	useEffect(() => {
		if (activeSectionId && !isAutoScrolled.current) {
			scrollToTabByLazyContainerId(activeSectionId);
		}
	}, [activeSectionId]);

	const onSectionTabClick = async (
		sectionTabInfo: SectionTabInfo,
		index: number,
	) => {
		const { lazyContainerId } = sectionTabInfo;
		if (onOverrideLazyload) await onOverrideLazyload();
		const selectionElement = document.getElementById(lazyContainerId);
		if (selectionElement) {
			isAutoScrolled.current = true;
			window.scrollTo({
				top: selectionElement.offsetTop - topOffset,
				left: 0,
				behavior: 'smooth',
			});
			setActiveSectionId(lazyContainerId);
			scrollToTabByLazyContainerId(lazyContainerId);
		}

		onSectionTabClickFromProps?.({ sectionTabInfo, index });
	};

	const sectionTabCards = sectionTabsInfo.map((sectionTab, index) => {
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
			<SubCategoryCardContainer
				className={subCategoryCardClass}
				key={id}
				id={id}
				onClick={() => onSectionTabClick(sectionTab, index)}
				$hasSectionIcon={!!sectionIcon}
			>
				<Conditional if={showIcons}>{Icon}</Conditional>
				<LSpan className={'sub-category-name'}>{title}</LSpan>
			</SubCategoryCardContainer>
		);
	});

	return (
		<SectionsTabCarouselContainer
			className={wrapperClassName}
			ref={selfRef}
			$hasBoxShadow={hasBoxShadow}
			$hide={hide}
		>
			{sectionTabCards}
		</SectionsTabCarouselContainer>
	);
};
export default SectionsTabCarousel;
