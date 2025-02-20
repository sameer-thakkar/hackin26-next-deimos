import React, { useState } from 'react';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import ExpandableSliderCard from 'Components/common/expandableCard';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import RenderOneOf from 'Components/common/renderOneOf';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { MediaType } from 'ReduxTypes/generics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { DrawerWrapper } from './highlightCard/styles';
import { HighlightCard, HighlightContentBody } from './highlightCard';
import { StyledContainer } from './styles';
import type { THighlightObj, TProps } from './types';

const MwebCarousel = dynamic(() => import('./mwebCarousel'));
const ExpandableCarousel = dynamic(
	() => import('Components/common/expandableCardCarousel'),
);

const CollectionHighlightSection = ({
	highlights,
	isPopupItem = false,
}: TProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const [modalOpenIndex, setModalOpenIndex] = useState<number | null>(null);
	const [modalOpen, setModalOpen] = useState<boolean>(false);
	const handleModalClose = () => setModalOpen(false);
	const handleModalOpen = (index: number) => {
		setModalOpen(true);
		setModalOpenIndex(index);
	};
	const trackCardViewed = (index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.HIGHLIGHTS,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};
	const trackCardExpanded = (index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.HIGHILIGHTS_CARD_EXPANDED,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};
	let filteredHighlights = highlights.filter(
		highlightObj => !!highlightObj.imageUrl,
	);
	let mwebCards;
	if (!isDesktop) {
		mwebCards = filteredHighlights.map(
			(highlightObj: THighlightObj, index: number) => {
				const { name, description, imageUrl } = highlightObj;
				return (
					<HighlightCard
						key={name}
						index={index}
						name={name}
						description={description}
						scrolledPast={false}
						media={{
							url: imageUrl,
							type: MediaType.IMAGE,
						}}
						onClickSeeMore={handleModalOpen}
						trackCardInView={trackCardViewed}
						isPopupItem={isPopupItem}
					/>
				);
			},
		);
		mwebCards.push(<div className='dummy' key='dummy' />);
	}
	return (
		<Conditional if={filteredHighlights.length >= 2}>
			<StyledContainer>
				<RenderOneOf
					positionalConditions={[isDesktop, !isDesktop]}
					noDefault={true}
				>
					<ExpandableCarousel
						heading={strings.HIGHLIGHTS}
						carouselGap={24}
					>
						{filteredHighlights.map(
							(highlightObj: THighlightObj, index: number) => {
								const { name, description, imageUrl } =
									highlightObj;
								return (
									<ExpandableSliderCard
										key={name}
										rank={index + 1}
										index={index}
										cardContentBody={ref => (
											<HighlightContentBody
												name={name}
												description={description}
												ref={ref}
											/>
										)}
										expandedContentHeight={'11.25rem'}
										expandedContentLineClamp={9}
										noDescription={!description}
										media={{
											image: {
												url: imageUrl,
												type: MediaType.IMAGE,
											},
											video: null,
										}}
										trackCardExpanded={() =>
											trackCardExpanded(index)
										}
										trackCardInView={trackCardViewed}
									/>
								);
							},
						)}
					</ExpandableCarousel>
					<div className='mweb-container'>
						<LH2 className='heading-text'>{strings.HIGHLIGHTS}</LH2>
						<MwebCarousel>{mwebCards}</MwebCarousel>
					</div>
				</RenderOneOf>
				<Conditional if={!isDesktop}>
					<PopUpSlide
						visible={modalOpen}
						allowTouchEvents
						isSelectorModal
						fullHeight={false}
						onClose={handleModalClose}
					>
						{modalOpenIndex !== null && (
							<DrawerWrapper>
								<div className='popup-header'>
									<LH3 className='highlight-header'>
										{
											filteredHighlights[modalOpenIndex]
												.name
										}
									</LH3>
									<button onClick={handleModalClose}>
										<CloseIcon className='close-icon' />
									</button>
								</div>
								<div className='popup-body'>
									<p
										className='popup-description'
										dangerouslySetInnerHTML={{
											__html: filteredHighlights[
												modalOpenIndex
											].description,
										}}
									/>
								</div>
							</DrawerWrapper>
						)}
					</PopUpSlide>
				</Conditional>
			</StyledContainer>
		</Conditional>
	);
};

export default CollectionHighlightSection;
