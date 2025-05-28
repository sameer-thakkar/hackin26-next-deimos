import type { MouseEvent } from 'react';
import React, { forwardRef, useRef } from 'react';

import type { TAccordionItem } from '@headout/eevee';
import { Accordion as EeveeAccordion, Box } from '@headout/eevee';

import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';

type AccordionProps = {
	clickHandler?: (e: MouseEvent) => void;
	isAccordionPanelOpen?: boolean;
	content: TAccordionItem['children'];
	useSchema?: TAccordionItem['useSchema'];
	trackClickEvent?: ({
		accordionState,
		target,
	}: {
		accordionState: boolean;
		target: EventTarget;
	}) => void;
	flushAlignment?: TAccordionItem['flushAlignment'];
	title?: TAccordionItem['title'];
	size?: TAccordionItem['size'];
};
const Accordion = (
	{
		content,
		clickHandler,
		useSchema = false,
		trackClickEvent,
		isAccordionPanelOpen = false,
		title,
		size,
	}: AccordionProps,
	ref: any,
) => {
	const accordionRef = useRef<HTMLUListElement>(null);

	const trackAccordionClickOnChange = (collapsed: boolean) => {
		if (!accordionRef.current) return;

		trackClickEvent?.({
			accordionState: !collapsed,
			target: accordionRef.current,
		});
	};

	return (
		<EeveeAccordion.Root ref={accordionRef}>
			<EeveeAccordion.Item
				size={size ?? 'medium'}
				flushAlignment
				title={extractInnerTextFromHTMLString(title ?? '')}
				useSchema={useSchema}
				data-qa-marker='accordion-content'
				collapsed={!isAccordionPanelOpen}
				onChange={trackAccordionClickOnChange}
			>
				<Box
					className='content-body'
					ref={ref}
					onClick={(e: MouseEvent) => clickHandler?.(e)}
				>
					{content}
				</Box>
			</EeveeAccordion.Item>
		</EeveeAccordion.Root>
	);
};

export default forwardRef(Accordion);
