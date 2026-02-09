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
