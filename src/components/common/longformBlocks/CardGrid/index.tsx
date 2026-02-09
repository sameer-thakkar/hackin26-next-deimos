import type { TCardGrid } from '@headout/espeon/components/LongformBlocks/LongformBlockCardGrid';
import { LongformBlockCardGrid } from '@headout/espeon/components/LongformBlocks/LongformBlockCardGrid';

import Blocks from 'Components/common/longformBlocks';
import { generateCardGridTrackingContext } from 'Components/common/longformBlocks/CardGrid/utils';

import { strings } from 'Constants/strings';

import type { TExtendedProps } from '../types';

const CardGrid = ({
	blockData,
	isMobile,
	currentPage,
	...block
}: TExtendedProps<TCardGrid>) => {
	const trackingContext = generateCardGridTrackingContext({
		pageType: currentPage,
	});

	return (
		<LongformBlockCardGrid
			{...block}
			blockData={blockData}
			Blocks={Blocks}
			isMobile={isMobile}
			trackingContext={trackingContext}
			strings={strings}
		/>
	);
};
export default CardGrid;
