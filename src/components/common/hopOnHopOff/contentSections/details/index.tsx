import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import {
	DetailsWrapper,
	Section,
	SectionHeader,
} from 'Components/common/hopOnHopOff/contentSections/details/style';
import { HtmlContent } from 'Components/common/htmlContent';

import { trackEvent } from 'Utils/analytics';
import { getCancellationPolicyContent } from 'Utils/productUtils';
import { getProduct } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import ImageGallery from '../../imageGallery';

const HopOnHopOffDetailsSection = ({ tgid }: { tgid: number }) => {
	const product = useSelector(state => getProduct(state, tgid));
	const {
		faq,
		ticketDeliveryInfo,
		cancellationPolicyV2: cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
		imageUploads,
	} = product;

	const cancellationPolicyContent = getCancellationPolicyContent({
		cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
	});

	const trackSectionViewedEvent = (sectionName: string, ranking: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.MICROSITE_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.RANKING]: ranking,
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
		});
	};

	return (
		<DetailsWrapper id='details-section-wrapper'>
			<Conditional if={faq}>
				<Section id='Need to Know'>
					<SectionHeader>Need to know</SectionHeader>
					<HtmlContent htmlContent={faq} disableTranslate />
				</Section>
			</Conditional>

			<Conditional if={imageUploads && imageUploads.length}>
				<Section id='Gallery'>
					<SectionHeader>Gallery</SectionHeader>

					<ImageGallery tgid={tgid} />
				</Section>
			</Conditional>

			<Conditional if={ticketDeliveryInfo}>
				<Section id='Tickets'>
					<SectionHeader>{strings.TICKETS}</SectionHeader>
					<HtmlContent
						htmlContent={ticketDeliveryInfo}
						disableTranslate
					/>
				</Section>
			</Conditional>

			<Conditional if={cancellationPolicyContent}>
				<Section id='Cancellation Policy'>
					<SectionHeader>
						{strings.CANCELLATION_POLICY_HEADING}
					</SectionHeader>
					<HtmlContent
						htmlContent={cancellationPolicyContent}
						disableTranslate
					/>
				</Section>
			</Conditional>
		</DetailsWrapper>
	);
};

export default HopOnHopOffDetailsSection;
