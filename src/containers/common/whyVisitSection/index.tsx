import { useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import TopReasonCard from 'Components/common/descriptionShimmerCard';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import type { CarouselRefActions } from 'Components/common/lateralCarousel';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import RenderOneOf from 'Components/common/renderOneOf';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackSectionViews } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import {
	ModalWrapper,
	StyledCardGrid,
	StyledContainer,
	StyledDrawerWrapper,
} from './styles';

const MwebCarousel = dynamic(
	() => import(/* webpackChunkName: "MwebCarousel" */ './mwebCarousel'),
);
const LateralCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "LateralCarousel" */ 'Components/common/lateralCarousel'
		),
);

const Modal = dynamic(
	() => import(/* webpackChunkName: "Modal" */ 'Components/common/modal'),
	{
		ssr: false,
	},
);
const NavigationButtons = dynamic(
	() =>
		import(
			/* webpackChunkName: "NavigationButtons" */ 'Components/desktop/navigationButtons'
		),
	{
		ssr: false,
	},
);
const PopUpSlide = dynamic(
	() =>
		import(
			/* webpackChunkName: "PopUpSlide" */ 'Components/mobile/popUpSlide'
		),
	{
		ssr: false,
	},
);

export type TTopReasonsObj = {
	heading: string;
	description: string;
};
type TWhyVisitSection = {
	poiName: string;
	reasonsList: TTopReasonsObj[];
};

const SHORT_CARD_DESC_LIMIT = 242;

const WhyVisitSection = ({ poiName, reasonsList }: TWhyVisitSection) => {
	const isMobile = !PlatformUtils.isDesktop();
	const carouselRef = useRef<CarouselRefActions | null>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const [modalOpenIndex, setModalOpenIndex] = useState<number | null>(null);
	const [modalOpen, setModalOpen] = useState<boolean>(false);

	const trackWhyVisitView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.WHY_VISIT,
		);
	}, []);

	const handleClose = () => {
		setModalOpen(false);
		setModalOpenIndex(null);
	};
	const handleOpen = (index: number) => {
		setModalOpen(true);
		setModalOpenIndex(index);
	};

	const carouselSettings = {
		elementsToSlide: 1,
		elementsToShow: 3,
		isCardsArrowsRequired: false,
		carouselRef,
		onSlideChanged,
	};

	const parsedReasonsList = reasonsList.map(({ heading, description }) => ({
		heading,
		description: extractInnerTextFromHTMLString(description),
	}));
	const shortCardsCarousel = parsedReasonsList.every(
		item => item?.description.length <= SHORT_CARD_DESC_LIMIT,
	);

	const cardsList = parsedReasonsList.map(
		({ heading, description }: TTopReasonsObj, index) => (
			<TopReasonCard
				key={heading}
				index={index}
				heading={heading}
				description={description}
				onClickSeeMore={handleOpen}
				shortVariant={shortCardsCarousel}
			/>
		),
	);
	if (isMobile) cardsList.push(<div key='dummy' className='dummy' />);

	return (
		<StyledContainer>
			<div className='container'>
				<FeedSectionHeader
					title={strings.formatString(
						strings.WHY_VISIT_POI_NAME,
						poiName,
					)}
					headingType={'h2'}
					onScrollIntoView={trackWhyVisitView}
				>
					<Conditional if={!isMobile && cardsList.length > 3}>
						<NavigationButtons
							showLeftArrow={showLeftArrow}
							showRightArrow={showRightArrow}
							prevSlide={carouselRef.current?.prevSlide}
							nextSlide={carouselRef.current?.nextSlide}
						/>
					</Conditional>
				</FeedSectionHeader>
			</div>
			<div className='carousel-container'>
				<RenderOneOf
					positionalConditions={[
						!isMobile && cardsList.length > 3,
						!isMobile,
						isMobile,
					]}
				>
					<LateralCarousel key='lateral' {...carouselSettings}>
						{cardsList}
					</LateralCarousel>

					<StyledCardGrid key='grid'>{cardsList}</StyledCardGrid>

					<MwebCarousel key='mweb'>{cardsList}</MwebCarousel>
				</RenderOneOf>
			</div>
			<div>
				<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
					<PopUpSlide
						visible={modalOpen}
						allowTouchEvents
						isSelectorModal
						fullHeight={false}
						onClose={handleClose}
					>
						{modalOpenIndex !== null && (
							<StyledDrawerWrapper>
								<div className='popup-header'>
									<LH3>
										{reasonsList[modalOpenIndex].heading}
									</LH3>
									<button onClick={handleClose}>
										<CloseIcon className='close-icon' />
									</button>
								</div>
								<div className='popup-body'>
									<p
										className='popup-description'
										dangerouslySetInnerHTML={{
											__html: reasonsList[modalOpenIndex]
												.description,
										}}
									/>
								</div>
							</StyledDrawerWrapper>
						)}
					</PopUpSlide>
					<ModalWrapper onClick={handleClose}>
						<Modal onRequestClose={handleClose} open={modalOpen}>
							{modalOpenIndex !== null && (
								<div className='description-modal'>
									<div className='modal-header'>
										<LH3>
											{
												reasonsList[modalOpenIndex]
													.heading
											}
										</LH3>
										<button onClick={handleClose}>
											<CloseIcon className='close-icon' />
										</button>
									</div>
									<div className='modal-body'>
										<p
											className='modal-description description'
											dangerouslySetInnerHTML={{
												__html: reasonsList[
													modalOpenIndex
												].description,
											}}
										/>
									</div>
								</div>
							)}
						</Modal>
					</ModalWrapper>
				</RenderOneOf>
			</div>
		</StyledContainer>
	);
};

export default WhyVisitSection;
