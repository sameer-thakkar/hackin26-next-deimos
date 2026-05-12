import React, { useCallback, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import ExpandableSliderCard from 'Components/common/expandableCard';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import RenderOneOf from 'Components/common/renderOneOf';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { trackEvent, trackSectionViews } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { MediaType } from 'ReduxTypes/generics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';

import { DrawerWrapper } from './highlightCard/styles';
import { HighlightCard, HighlightContentBody } from './highlightCard';
import { StyledContainer } from './styles';
import type { THighlightObj, TProps } from './types';

const MwebCarousel = dynamic(
	() => import(/* webpackChunkName: "MwebCarousel" */ './mwebCarousel'),
);
const ExpandableCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "ExpandableCarousel" */ 'Components/common/expandableCardCarousel'
		),
);

const CollectionHighlightSection = ({
	highlights,
	isPopupItem = false,
}: TProps) => {
	const intl = useIntlAdapter();
	const isDesktop = PlatformUtils.isDesktop();
	const [modalOpenIndex, setModalOpenIndex] = useState<number | null>(null);
	const [modalOpen, setModalOpen] = useState<boolean>(false);
	const handleModalClose = () => setModalOpen(false);
	const handleModalOpen = (index: number) => {
		setModalOpen(true);
		setModalOpenIndex(index);
	};

	const trackHighlightsView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.HIGHLIGHTS,
			),
		[],
	);

	const handleCardExpanded = useCallback((index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.HIGHLIGHTS_CARD_EXPANDED,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	}, []);
	const getCardExpandedHandler = useCallback(
		(index: number) => () => handleCardExpanded(index),
		[handleCardExpanded],
	);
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
						isPopupItem={isPopupItem}
					/>
				);
			},
		);
		mwebCards.push(<div className='dummy' key='dummy' />);
	}
	return (
		<Conditional if={filteredHighlights.length >= 2}>
			<TrackScrollIntoView callback={trackHighlightsView}>
				<StyledContainer>
					<RenderOneOf
						positionalConditions={[isDesktop, !isDesktop]}
						noDefault={true}
					>
						<ExpandableCarousel
							heading={intl.t('HIGHLIGHTS')}
							carouselGap={24}
						>
							{filteredHighlights.map(
								(
									highlightObj: THighlightObj,
									index: number,
								) => {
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
											trackCardExpanded={getCardExpandedHandler(
												index,
											)}
										/>
									);
								},
							)}
						</ExpandableCarousel>
						<div className='mweb-container'>
							<LH2 className='core-section-header-container heading-text'>
								{intl.t('HIGHLIGHTS')}
							</LH2>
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
												filteredHighlights[
													modalOpenIndex
												].name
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
			</TrackScrollIntoView>
		</Conditional>
	);
};

export default CollectionHighlightSection;
