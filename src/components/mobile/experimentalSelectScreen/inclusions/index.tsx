import type { FC } from 'react';
import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useSelector } from 'react-redux';

import ExternalLinkPopup from 'Components/common/externalLinkPopup/externalLinkPopup';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import { cleanupVariantInfo } from 'Utils/bookingFlowUtils';
import { getBooking } from 'Utils/crossSell/stateSelectors';
import { parseMarkdownToList } from 'Utils/gen';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { AnimatedCard } from '../variants/variantCard/components/animatedCard';

import { InfoBox } from './styles';

interface InclusionsProps {
	markdown: string;
	setMoreDetailsExpanded: (state: boolean) => void;
	showFullContent: boolean;
	isCrossSell: boolean;
	defaultExpanded?: boolean;
	actionButtonText?: {
		expand: string;
		collapse: string;
	};
	variantName?: string;
	variantId?: number;
}

export const Inclusions: FC<InclusionsProps> = props => {
	const {
		markdown,
		setMoreDetailsExpanded,
		showFullContent,
		isCrossSell,
		defaultExpanded = false,
		actionButtonText,
		variantName,
		variantId,
	} = props;

	const [isOpen, setIsOpen] = useState(false);

	const { tgid } = useVariantCard();
	const { selectedTourId } = useSelector((state: any) =>
		getBooking(state, tgid, isCrossSell),
	);

	const isSingleItem = parseMarkdownToList(markdown)?.length <= 2;
	const cardRef = useRef<HTMLDivElement | null>(null);
	const infoBoxRef = useRef<HTMLDivElement | null>(null);

	useDidUpdateEffect(() => {
		setMoreDetailsExpanded(isOpen);
	}, [isOpen]);

	const finalMarkdown = cleanupVariantInfo(markdown);

	const markdownComponents = {
		a({ href, children }: any) {
			return (
				<ExternalLinkPopup
					href={href ?? ''}
					externalLinkPopupHeader={variantName}
					metadata={{
						[ANALYTICS_PROPERTIES.VARIANT_NAME]: variantName,
						[ANALYTICS_PROPERTIES.VID]: variantId,
						[ANALYTICS_PROPERTIES.LABEL]: finalMarkdown,
					}}
				>
					{children}
				</ExternalLinkPopup>
			);
		},
	};

	return (
		<InfoBox ref={infoBoxRef}>
			<AnimatedCard
				ref={cardRef}
				fullComponentButton={false}
				updateParentState={setIsOpen}
				secondaryContent={
					<div className='openList'>
						<ReactMarkdown components={markdownComponents}>
							{finalMarkdown}
						</ReactMarkdown>
					</div>
				}
				trackReadMoreClick={() => {
					trackEvent({
						eventName: 'Variant Inclusions Interacted',
						Action: isOpen ? 'Collapse' : 'Expand',
					});
				}}
				showFullContent={showFullContent}
				showToggleButton={true}
				defaultOpen={defaultExpanded}
				actionButtonText={actionButtonText}
			/>
		</InfoBox>
	);
};
