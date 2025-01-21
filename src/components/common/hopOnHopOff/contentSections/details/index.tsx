import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import { Divider } from 'Containers/desktop/hopOnHopOff/components/Divider';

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

const HopOnHopOffDetailsSection = ({
	tgid,
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
	heroImageDimension,
	imageDimensions,
}: {
	tgid: number;
	showHoHoExperimentV2?: boolean;
	showHopOnHopOffRevampExperiment?: boolean;
	heroImageDimension?: {
		width: number;
		height: number;
	};
	imageDimensions?: {
		width: number;
		height: number;
	};
}) => {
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
				<Divider showDivider={showHopOnHopOffRevampExperiment}>
					<Section id='Need to Know'>
						<SectionHeader
							$showHoHoExperimentV2={showHoHoExperimentV2}
						>
							{strings.HOHO.NEED_TO_KNOW}
						</SectionHeader>
						<HtmlContent htmlContent={faq} disableTranslate />
					</Section>
				</Divider>
			</Conditional>

			<Conditional if={imageUploads && imageUploads.length}>
				<Divider showDivider={showHopOnHopOffRevampExperiment}>
					<Section id='Gallery'>
						<SectionHeader
							$showHoHoExperimentV2={showHoHoExperimentV2}
						>
							{strings.HOHO.GALLERY}
						</SectionHeader>

						<ImageGallery
							tgid={tgid}
							heroImageDimension={heroImageDimension}
							imageDimensions={imageDimensions}
						/>
					</Section>
				</Divider>
			</Conditional>

			<Conditional if={ticketDeliveryInfo && !showHoHoExperimentV2}>
				<Divider showDivider={showHopOnHopOffRevampExperiment}>
					<Section id='Tickets'>
						<SectionHeader
							$showHoHoExperimentV2={showHoHoExperimentV2}
						>
							{strings.TICKETS}
						</SectionHeader>
						<HtmlContent
							htmlContent={ticketDeliveryInfo}
							disableTranslate
						/>
					</Section>
				</Divider>
			</Conditional>

			<Conditional if={cancellationPolicyContent}>
				<Divider showDivider={showHopOnHopOffRevampExperiment}>
					<Section id='Cancellation Policy'>
						<SectionHeader
							$showHoHoExperimentV2={showHoHoExperimentV2}
						>
							{strings.CANCELLATION_POLICY_HEADING}
						</SectionHeader>
						<HtmlContent
							htmlContent={cancellationPolicyContent}
							disableTranslate
						/>
					</Section>
				</Divider>
			</Conditional>
		</DetailsWrapper>
	);
};

export default HopOnHopOffDetailsSection;
