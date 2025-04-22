import { useEffect, useRef, useState } from 'react';
import { Box } from 'styled-system/jsx';

import { Icon, Link } from '@headout/eevee';
import Minus from '@headout/onix/web/ui/symbols/stroke/Minus';
import Plus from '@headout/onix/web/ui/symbols/stroke/Plus';
import { css } from '@headout/pixie/css';

import { Divider } from 'Containers/desktop/hopOnHopOff/components/Divider';

import Conditional from 'Components/common/conditional';
import ImageGallery from 'Components/common/hopOnHopOff/imageGallery';
import { HtmlContent } from 'Components/common/htmlContent';
import {
	Section,
	SectionHeader,
} from 'Components/mobile/newSelectPage/details/style';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { SELECT_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const OFFSET_HEIGHT = 240;
const truncateSections = ['highlights', 'faq'];

export const ContentSection = ({
	sectionName,
	showHoHoExperimentV2,
	labels,
	product,
	showHopOnHopOffRevampExperiment,
	imageUploads,
	tgid,
	heroImageDimension,
	imageDimensions,
}: {
	sectionName: string;
	showHoHoExperimentV2?: boolean;
	labels: any;
	product: any;
	showHopOnHopOffRevampExperiment?: boolean;
	imageUploads: any;
	tgid: number;
	heroImageDimension: any;
	imageDimensions: any;
}) => {
	const ref = useRef(null) as any;
	const [isExpanded, toggleExpanded] = useState(false);
	const [contentHeight, setContentHeight] = useState(0);
	const [showOverlay, setShowOverlay] = useState(false);

	useEffect(() => {
		if (
			ref.current &&
			truncateSections.includes(sectionName) &&
			!PlatformUtils.isDesktop()
		) {
			const height = ref.current.scrollHeight;
			setContentHeight(height);

			if (height > OFFSET_HEIGHT && !isExpanded) {
				ref.current.style.maxHeight = `${OFFSET_HEIGHT}px`;
				ref.current.style.overflow = 'hidden';
				ref.current.style.position = 'relative';
				setShowOverlay(true);
			} else {
				ref.current.style.maxHeight = `${height}px`;
				ref.current.style.overflow = 'visible';

				setShowOverlay(false);
			}
		}
	}, [ref, sectionName, isExpanded]);

	const handleReadMore = () => {
		if (ref.current) {
			trackEvent({
				eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
				Label: `${sectionName} read more`,
			});
			if (isExpanded) {
				ref.current.style.transition = 'all 0.3s ease-out';

				toggleExpanded(false);
				setShowOverlay(true);

				ref.current.style.maxHeight = `${OFFSET_HEIGHT}px`;
			} else {
				ref.current.style.transition = 'all 0.3s ease-out';

				toggleExpanded(true);
				setShowOverlay(false);

				ref.current.style.maxHeight = `${contentHeight}px`;
			}
		}
	};

	return (
		<>
			<Divider showDivider={showHopOnHopOffRevampExperiment}>
				<Section
					className='tab-detail-section'
					id={sectionName}
					data-tab-name={labels?.[sectionName] ?? sectionName}
					ref={ref}
					onClick={() => {
						if (
							truncateSections.includes(sectionName) &&
							!isExpanded &&
							!PlatformUtils.isDesktop()
						) {
							handleReadMore();
						}
					}}
				>
					<SectionHeader $showHoHoExperimentV2={showHoHoExperimentV2}>
						{labels?.[sectionName] ?? sectionName}
					</SectionHeader>
					<HtmlContent
						htmlContent={product[sectionName]}
						disableTranslate
					/>
					<Conditional
						if={
							showOverlay &&
							truncateSections.includes(sectionName) &&
							!PlatformUtils.isDesktop()
						}
					>
						<Box className={overlay}></Box>
					</Conditional>
				</Section>
				<Conditional
					if={
						truncateSections.includes(sectionName) &&
						!PlatformUtils.isDesktop()
					}
				>
					<Box className={readMoreButton}>
						<Link
							as='button'
							className='read-more-button'
							size={'regular'}
							onClick={handleReadMore}
							text={
								isExpanded
									? strings.SHARED_AIRPORT_TRANSFER.READ_LESS
									: strings.READ_MORE
							}
							linkType='grey1'
							heavy={false}
							trailingIcon={
								isExpanded ? (
									<Icon svg={Minus} name='arrow-up' />
								) : (
									<Icon svg={Plus} name='arrow-down' />
								)
							}
						/>
					</Box>
				</Conditional>
			</Divider>
			<Conditional
				if={
					imageUploads &&
					imageUploads.length &&
					sectionName === 'highlights'
				}
			>
				<Box>
					<Divider showDivider={showHopOnHopOffRevampExperiment}>
						<Section
							data-tab-name={strings.HOHO.GALLERY}
							className='tab-detail-section'
							id='Gallery'
						>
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
				</Box>
			</Conditional>
		</>
	);
};

const overlay = css({
	position: 'absolute',
	bottom: 0,
	left: 0,
	width: '100%',
	height: '60%',
	background:
		'linear-gradient(0deg, #FFFFFF 0%, rgba(255, 255, 255, 0) 100%)',
});

const readMoreButton = css({
	marginTop: 'space.12',

	'& .read-more-button': {
		color: 'semantic.text.grey.1 !important',
	},
});
