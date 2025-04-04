import { useState } from 'react';
import { useRouter } from 'next/router';

import {
	EXPAND_SCROLL_OFFSET,
	MAX_COLLECTIONS_TO_SHOW,
	MIN_COLLECTIONS_TO_SHOW,
} from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/constants';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

export const useCollectionVisibility = (
	totalCollections: number,
	cityCode: string,
	lang: string,
	allPlacesToVisitURL: string,
) => {
	const router = useRouter();
	const [visibleCollectionsCnt, setVisibleCollectionsCnt] = useState(
		totalCollections <= MAX_COLLECTIONS_TO_SHOW
			? totalCollections
			: MIN_COLLECTIONS_TO_SHOW,
	);

	const isSeeAllLabelVisible = visibleCollectionsCnt === totalCollections;
	const remainingCollections = totalCollections - visibleCollectionsCnt;
	const ctaLabel = isSeeAllLabelVisible
		? strings.CMN_SEE_ALL
		: strings.formatString(strings.TOFU.SEE_MORE, remainingCollections);

	const handleShowMoreClick = () => {
		trackEvent({
			eventName: isSeeAllLabelVisible
				? ANALYTICS_EVENTS.SEE_ALL_COLLECTIONS_CTA_CLICKED
				: ANALYTICS_EVENTS.SEE_MORE_COLLECTIONS_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
		});

		if (isSeeAllLabelVisible) {
			router.push(allPlacesToVisitURL);
			return;
		} else {
			setVisibleCollectionsCnt(totalCollections);
			scrollToCollectionCardById(visibleCollectionsCnt);
		}
	};

	const scrollToCollectionCardById = (index: number): void => {
		requestAnimationFrame(() => {
			const collectionCardElem = document.getElementById(
				`vertical-collection-card-${index}`,
			);

			if (!collectionCardElem) {
				return;
			}

			const collectionCardElemBoundingRect =
				collectionCardElem.getBoundingClientRect();

			const scrollTarget =
				window.scrollY +
				collectionCardElemBoundingRect.top -
				EXPAND_SCROLL_OFFSET;

			window.scrollTo({
				top: scrollTarget,
				behavior: 'smooth',
			});
		});
	};

	return {
		visibleCollectionsCnt,
		isSeeAllLabelVisible,
		ctaLabel,
		handleShowMoreClick,
		hideCta: isSeeAllLabelVisible,
	};
};
