import type { TRichtext } from '@headout/espeon/components/LongformBlocks/LongformBlockRichtext';
import { LongformBlockRichtext } from '@headout/espeon/components/LongformBlocks/LongformBlockRichtext';

import { generateRichTextTrackingContext } from 'Components/common/longformBlocks/RichText/utils';

import type { TExtendedProps } from '../types';

const RichTextBlock = ({
	blockData,
	isMobile,
	currentPage,
	...block
}: TExtendedProps<TRichtext>) => {
	const trackingContext = generateRichTextTrackingContext({
		pageType: currentPage,
	});

	if (!blockData?.richText?.markdown) return null;

	return (
		<LongformBlockRichtext
			{...block}
			blockData={blockData}
			trackingContext={trackingContext}
			isMobile={isMobile}
			strings={{}}
		/>
	);
};
export default RichTextBlock;
