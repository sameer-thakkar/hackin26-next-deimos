import React from 'react';
import dynamic from 'next/dynamic';

import { SCROLL_OFFSET } from 'Containers/common/entertainmentCollectionPage/constants';

import PlatformUtils from 'Utils/platformUtils';

import { useSectionsTabCarouselData } from './hooks/useSectionsTabCarouselData';
import type { TSectionsTabCarouselProps } from './types';

const CommonSectionsTabCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "collection-sections-tab-carousel" */ 'Components/common/sectionsTabCarousel'
	).then(mod => mod.SectionsTabCarousel),
);

const SectionsTabCarousel: React.FC<TSectionsTabCarouselProps> = ({
	collectionId,
	onOverrideLazyload,
	resetAtTop = true,
	showIcons = true,
	wrapperClassName = '',
	hide = false,
	topOffset = SCROLL_OFFSET,
	intersectionObserverOptions,
}) => {
	const isMobile = !PlatformUtils.isDesktop();

	const { carouselSections, loading } = useSectionsTabCarouselData({
		collectionId,
	});

	if (loading || carouselSections.length === 0) {
		return null;
	}

	return (
		<CommonSectionsTabCarousel
			sectionTabInfos={carouselSections}
			resetAtTop={resetAtTop}
			topOffset={isMobile ? topOffset.mweb : topOffset.dweb}
			showIcons={showIcons}
			onOverrideLazyload={onOverrideLazyload || (() => {})}
			wrapperClassName={wrapperClassName}
			hide={hide}
			isMobile={isMobile}
			intersectionObserverOptions={intersectionObserverOptions}
		/>
	);
};

export default SectionsTabCarousel;
