import { useSelector } from 'react-redux';

import { Divider } from 'Containers/desktop/hopOnHopOff/components/Divider';

import Conditional from 'Components/common/conditional';
import { HtmlContent } from 'Components/common/htmlContent';
import DwebUserReviewCards from 'Components/desktop/newSelectScreen/userReviewCard';
import { ContentSection } from 'Components/mobile/newSelectPage/details/components';
import {
	DetailsWrapper,
	Section,
	SectionHeader,
} from 'Components/mobile/newSelectPage/details/style';

import PlatformUtils from 'Utils/platformUtils';
import { getCancellationPolicyContent } from 'Utils/productUtils';
import { getProduct } from 'Utils/stateUtils';

import { sectionList } from 'Constants/constants';
import { strings } from 'Constants/strings';

type TSelectPageDetailsSectionProps = {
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
};

type TSectionLabels = {
	[K in (typeof sectionList)[number]]: string;
};

export const NewSelectPageDetailsSection: React.FC<
	TSelectPageDetailsSectionProps
> = ({
	tgid,
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
	heroImageDimension,
	imageDimensions,
}) => {
	const product = useSelector(state => getProduct(state, tgid));
	const {
		cancellationPolicyV2: cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
		imageUploads,
	} = product;

	const labels: TSectionLabels = {
		highlights: strings.PP_HEADING_HIGHLIGHTS,
		ticketValidity: strings.VALIDITY.HEADING,
		cancellationPolicy: strings.CANCELLATION_POLICY_HEADING,
		operatingHours: strings.OPERATING_HOURS,
		faq: strings.HOHO.NEED_TO_KNOW,
		ticketDeliveryInfo: strings.MEETING_POINT,
		startLocation: strings.PP_HEADING_WHERE,
		additionalInfo: strings.PP_HEADING_ADD_INFO,
		needToKnow: strings.HOHO.NEED_TO_KNOW,
	};

	const cancellationPolicyContent = getCancellationPolicyContent({
		cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
	});

	return (
		<DetailsWrapper id='details-section-wrapper'>
			<Conditional if={PlatformUtils.isDesktop()}>
				<DwebUserReviewCards tgid={tgid} />
			</Conditional>
			{sectionList.map(sectionName => {
				return (
					<Conditional
						key={sectionName}
						if={
							product?.[sectionName] &&
							typeof product?.[sectionName] === 'string'
						}
					>
						<ContentSection
							sectionName={sectionName}
							showHoHoExperimentV2={showHoHoExperimentV2}
							labels={labels}
							product={product}
							showHopOnHopOffRevampExperiment={
								showHopOnHopOffRevampExperiment
							}
							imageUploads={imageUploads}
							tgid={tgid}
							heroImageDimension={heroImageDimension}
							imageDimensions={imageDimensions}
						/>
					</Conditional>
				);
			})}

			<Conditional if={cancellationPolicyContent}>
				<Divider showDivider={showHopOnHopOffRevampExperiment}>
					<Section
						className='tab-detail-section'
						id='Cancellation Policy'
						data-tab-name={strings.CANCELLATION_POLICY_HEADING}
					>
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
