import type { TCard } from '@headout/espeon/components/LongformBlocks/LongformBlockCard';
import type { TCardCarousel } from '@headout/espeon/components/LongformBlocks/LongformBlockCardCarousel';
import { LongformBlockCardCarousel } from '@headout/espeon/components/LongformBlocks/LongformBlockCardCarousel';

import { generateCardCarouselTrackingContext } from 'Components/common/longformBlocks/CardCarousel/utils';

import { strings } from 'Constants/strings';

import type { TExtendedProps } from '../types';

const CardCarousel = ({
	blockData,
	isMobile,
	currentPage,
	...block
}: TExtendedProps<TCardCarousel>) => {
	const trackingContext = generateCardCarouselTrackingContext({
		pageType: currentPage,
	});

	const { title, richText, exitRichText, blocks } = blockData || {};
	const hasItems = blocks?.some((block: TCard) => {
		const { title, richText, mediaItems, action } = block?.blockData || {};
		return !!(
			title ||
			richText?.markdown ||
			mediaItems?.length ||
			action?.length
		);
	});

	if (!title && !richText?.markdown && !exitRichText?.markdown && !hasItems)
		return null;

	return (
		<LongformBlockCardCarousel
			{...block}
			blockData={blockData}
			isMobile={isMobile}
			strings={strings}
			trackingContext={trackingContext}
		/>
	);
};
export default CardCarousel;
