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
	return (
		<LongformBlockTabWrapper
			{...block}
			blockData={blockData}
			isMobile={isMobile}
			Blocks={Blocks}
			trackingContext={trackingContext}
		/>
	);
};
export default TabWrapper;
