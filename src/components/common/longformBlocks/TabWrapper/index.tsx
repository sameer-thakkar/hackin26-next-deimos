import type { TCard } from '@headout/espeon/components/LongformBlocks/LongformBlockCard';
import type { TTabWrapper } from '@headout/espeon/components/LongformBlocks/LongformBlockTabWrapper';
import { LongformBlockTabWrapper } from '@headout/espeon/components/LongformBlocks/LongformBlockTabWrapper';

import Blocks from 'Components/common/longformBlocks';
import { generateTabWrapperTrackingContext } from 'Components/common/longformBlocks/TabWrapper/utils';

import type { TExtendedProps } from '../types';

const TabWrapper = ({
	blockData,
	isMobile,
	currentPage,
	...block
}: TExtendedProps<TTabWrapper>) => {
	const trackingContext = generateTabWrapperTrackingContext({
		pageType: currentPage,
	});

	const { title, richText, tabItems } = blockData || {};
	const hasItems = tabItems?.some(item => {
		const { title, richText, mediaItems, action } =
			(item?.tabContent?.[0] as TCard)?.blockData || {};
		return !!(
			title ||
			richText?.markdown ||
			mediaItems?.length ||
			action?.length
		);
	});

	if (!title && !richText?.markdown && !hasItems) return null;

	return (
		<LongformBlockTabWrapper
			{...block}
			blockData={blockData}
			isMobile={isMobile}
			Blocks={Blocks}
			trackingContext={trackingContext}
			strings={{}}
		/>
	);
};
export default TabWrapper;
