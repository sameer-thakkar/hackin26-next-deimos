import type { TAccordion } from '@headout/espeon/components/LongformBlocks/LongformBlockAccordion';
import { LongformBlockAccordion } from '@headout/espeon/components/LongformBlocks/LongformBlockAccordion';

import { generateAccordionTrackingContext } from 'Components/common/longformBlocks/Accordion/utils';

import { strings } from 'Constants/strings';

import type { TExtendedProps } from '../types';

const Accordion = ({
	blockData,
	isMobile,
	currentPage,
	...block
}: TExtendedProps<TAccordion>) => {
	const trackingContext = generateAccordionTrackingContext({
		pageType: currentPage,
	});
	return (
		<LongformBlockAccordion
			{...block}
			blockData={blockData}
			isMobile={isMobile}
			trackingContext={trackingContext}
			strings={{
				FREQUENTLY_ASKED_QUESTIONS: strings.GUARANTEE_PAGE.FAQ.TITLE,
			}}
		/>
	);
};
export default Accordion;
