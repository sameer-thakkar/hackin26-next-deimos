import { useMemo, useRef, useState } from 'react';

import {
	Swiper,
	type TSwiperRefActions,
} from '@headout/espeon/components/common/CustomSwiper';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import NavigationButtons from 'Components/desktop/navigationButtons';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { ModalWrapper, StyledDrawerWrapper } from '../whyVisitSection/styles';

import { FunFactCard } from './funFactCard';
import {
	StyledBgImg,
	StyledCardGrid,
	StyledFunFactsContainer,
	StyledMwebCarousel,
} from './styles';

const FunFactsSection = ({ funFacts }: { funFacts: string[] }) => {
	const swiperRef = useRef<TSwiperRefActions | null>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	const [modalOpenIndex, setModalOpenIndex] = useState<number | null>(null);
	const [modalOpen, setModalOpen] = useState<boolean>(false);
	const handleClose = () => {
		setModalOpen(false);
		setModalOpenIndex(null);
	};
	const handleOpen = (index: number) => {
		setModalOpen(true);
		setModalOpenIndex(index);
		trackEvent({
			eventName: ANALYTICS_EVENTS.POPUP_SHOWN,
			[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.DID_YOU_KNOW,
		});
	};

	const isMobile = !PlatformUtils.isDesktop();

	const trackFunFactsView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.DID_YOU_KNOW,
		);
	}, []);

	const cardsList = funFacts?.map((fact, index) => (
		<FunFactCard
			key={`fun-fact-card-${index}`}
			index={index}
			fact={fact}
			onClickSeeMore={handleOpen}
		/>
	));

	return (
		<TrackScrollIntoView callback={trackFunFactsView}>
			<StyledFunFactsContainer>
				<StyledBgImg
					src={
						'https://cdn-imgix.headout.com/assets/svg/fun-facts-bg.svg'
					}
				/>
				<div className='section-container'>
					<div className='section-header'>
						<div className='header-container core-section-header-container'>
							<div className='title'>{strings.DID_YOU_KNOW}</div>
						</div>

						<Conditional if={!isMobile && cardsList.length > 3}>
							<NavigationButtons
								showLeftArrow={showLeftArrow}
								showRightArrow={showRightArrow}
								prevSlide={swiperRef.current?.prevSlide}
								nextSlide={swiperRef.current?.nextSlide}
							/>
						</Conditional>
					</div>
					<div className='carousel-container'>
						<RenderOneOf
							positionalConditions={[
								!isMobile && cardsList.length > 3,
								!isMobile,
								isMobile,
							]}
						>
							<Swiper
								key='swiper'
								slidesToScrollBy={1}
								slidesToShow={3}
								swiperRef={swiperRef}
								onSlideChanged={onSlideChanged}
								nextPrevControlPosX={'-0.8rem'}
								slideWidth='25.32rem' // cardWidth+spacing
								isMobile={isMobile}
							>
								{cardsList}
							</Swiper>

							<StyledCardGrid key='grid'>
								{cardsList}
							</StyledCardGrid>

							<StyledMwebCarousel key='mweb'>
								{cardsList}
							</StyledMwebCarousel>
						</RenderOneOf>
					</div>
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
										<div>
											<Image
												src='https://cdn-imgix.headout.com/assets/svg/pink-pin.svg'
												alt='Pin'
												width={40}
												height={40}
												className='card-pin'
												density={2.1}
											/>
										</div>

										<button onClick={handleClose}>
											<CloseIcon className='close-icon' />
										</button>
									</div>
									<div className='popup-body'>
										<p className='popup-description'>
											{funFacts[modalOpenIndex]}
										</p>
									</div>
								</StyledDrawerWrapper>
							)}
						</PopUpSlide>
						<ModalWrapper onClick={handleClose}>
							<Modal
								onRequestClose={handleClose}
								open={modalOpen}
							>
								{modalOpenIndex !== null && (
									<div className='description-modal'>
										<div className='modal-header'>
											<div>
												<Image
													src='https://cdn-imgix.headout.com/assets/svg/pink-pin.svg'
													alt='Pin'
													width={40}
													height={40}
													className='card-pin'
													density={2.1}
												/>
											</div>
											<button onClick={handleClose}>
												<CloseIcon className='close-icon' />
											</button>
										</div>
										<div className='modal-body'>
											<p className='modal-description description'>
												{funFacts[modalOpenIndex]}
											</p>
										</div>
									</div>
								)}
							</Modal>
						</ModalWrapper>
					</RenderOneOf>
				</div>
			</StyledFunFactsContainer>
		</TrackScrollIntoView>
	);
};

export default FunFactsSection;
