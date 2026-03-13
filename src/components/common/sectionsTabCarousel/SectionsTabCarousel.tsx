import React from 'react';
import dynamic from 'next/dynamic';

import { Icon } from '@headout/eevee';
import { getIconName } from '@headout/onix/web/utils/index';
import { cx } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

import CategorySubCategoryIcon from 'Components/common/categoriesAndSubCategories/categorySubCategoryIcon';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getSectionContainerId } from 'Utils/cityUtils';

import {
	sectionCardButtonStyles,
	sectionsListItemStyles,
	sectionsTabCarouselContainerStyles,
} from './styles';
import type { TSectionTabsCarouselProps } from './types';
import { useSectionsTabCarousel } from './useSectionsTabCarousel';

const Swiper = dynamic(() =>
	import(
		/* webpackChunkName: "CustomSwiper" */ '@headout/espeon/components/common/CustomSwiper'
	).then(mod => mod.Swiper),
);

export const SectionsTabCarousel: React.FC<
	React.PropsWithChildren<TSectionTabsCarouselProps>
> = ({
	sectionTabInfos = [],
	topOffset = 0,
	onOverrideLazyload,
	isOnCollectionsPage,
	resetAtTop,
	bgColor,
	onSectionTabClick: onSectionTabClickFromProps,
	showIcons = true,
	wrapperClassName = '',
	hide = false,
	isMobile = false,
	intersectionObserverOptions = {},
}) => {
	const {
		sectionsTabCarouselContainerRef,
		stickySentinelRef,
		activeSectionId,
		isSticking,
		onSectionTabClick,
	} = useSectionsTabCarousel({
		sectionTabInfos,
		topOffset,
		onOverrideLazyload,
		resetAtTop,
		onSectionTabClick: onSectionTabClickFromProps,
		isMobile,
		intersectionObserverOptions,
	});

	const sectionTabCards = sectionTabInfos.map((sectionTab, index) => {
		const {
			title,
			type,
			entityId,
			isCategory,
			lazyContainerId,
			icon: sectionIcon,
			iconName,
		} = sectionTab;
		const id = getSectionContainerId({ type, title, suffix: '_tabs' });
		const isSelected = activeSectionId === lazyContainerId;

		const sectionTabIcon = sectionIcon ? (
			sectionIcon
		) : iconName ? (
			<Icon iconName={iconName} height={20} width={20} />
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

		const buttonCls = cx(
			sectionCardButtonStyles({
				isMobile,
				hasSectionIcon: !!sectionTabIcon,
				isSelected,
			}),
		);

		const content = (
			<button
				className={buttonCls}
				id={id}
				onClick={() => onSectionTabClick(sectionTab, index)}
			>
				<Conditional if={showIcons}>{sectionTabIcon}</Conditional>
				<LSpan className={'sub-category-name'}>{title}</LSpan>
			</button>
		);

		if (isMobile) {
			return <React.Fragment key={id}>{content}</React.Fragment>;
		}

		return (
			<div key={id} className={sectionsListItemStyles}>
				{content}
			</div>
		);
	});

	const containerClass = cx(
		sectionsTabCarouselContainerStyles({
			isMobile,
			isOnCollectionsPage: !!isOnCollectionsPage,
			isSticking,
			isHidden: hide,
		}),
		!isMobile && 'horizontal-scroll-wrapper',
		'sections-tab-container',
		wrapperClassName,
	);

	if (isMobile) {
		return (
			<>
				<div ref={stickySentinelRef} />
				<div
					ref={sectionsTabCarouselContainerRef}
					className={containerClass}
					{...(bgColor && {
						style: {
							'--carousel-bg': bgColor,
						} as React.CSSProperties,
					})}
				>
					{sectionTabCards}
				</div>
			</>
		);
	}

	return (
		<>
			<div ref={stickySentinelRef} />
			<div
				ref={sectionsTabCarouselContainerRef}
				className={containerClass}
				{...(bgColor && {
					style: { '--carousel-bg': bgColor } as React.CSSProperties,
				})}
			>
				<div className='cities-card-list'>
					<Swiper
						slideWidth='variable'
						slideGap={token('spacing.space.12')}
						showBlurNearEdges
						nextPrevControls='show'
						nextPrevControlPosX='0px'
						nextPrevControlSize='medium'
						isMobile={false}
					>
						{sectionTabCards}
					</Swiper>
				</div>
			</div>
		</>
	);
};
