import type { TCard } from '@headout/espeon/components/LongformBlocks/LongformBlockCard';
import { LongformBlockCard } from '@headout/espeon/components/LongformBlocks/LongformBlockCard';

import { generateCardTrackingContext } from 'Components/common/longformBlocks/Card/utils';

import type { TExtendedProps } from '../types';

const CardBlock = ({
	blockData,
	isMobile,
	currentPage,
	...block
}: TExtendedProps<TCard>) => {
	const trackingContext = generateCardTrackingContext({
		pageType: currentPage,
	});
	return (
		<LongformBlockCard
			blockData={blockData}
			isMobile={isMobile}
			trackingContext={trackingContext}
			strings={{}}
			{...blockData}
			{...block}
		/>
	);
};
export default CardBlock;
