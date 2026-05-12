import type { TAccordion } from '@headout/espeon/components/LongformBlocks/LongformBlockAccordion';
import { LongformBlockAccordion } from '@headout/espeon/components/LongformBlocks/LongformBlockAccordion';

import { generateAccordionTrackingContext } from 'Components/common/longformBlocks/Accordion/utils';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TExtendedProps } from '../types';

const Accordion = ({
	blockData,
	isMobile,
	currentPage,
	...block
}: TExtendedProps<TAccordion>) => {
	const intl = useIntlAdapter();
	const trackingContext = generateAccordionTrackingContext({
		pageType: currentPage,
	});

	const { title, items } = blockData || {};
	const hasItems = items?.some(
		item => item?.title || item?.richText?.markdown,
	);

	if (!title && !hasItems) return null;

	return (
		<LongformBlockAccordion
			{...block}
			blockData={blockData}
			isMobile={isMobile}
			trackingContext={trackingContext}
			strings={{
				FREQUENTLY_ASKED_QUESTIONS: intl.t('GUARANTEE_PAGE.FAQ.TITLE'),
			}}
		/>
	);
};
export default Accordion;
