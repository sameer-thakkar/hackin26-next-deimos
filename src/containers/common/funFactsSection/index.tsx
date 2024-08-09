import React, { useEffect, useRef, useState } from 'react';

import Conditional from 'Components/common/conditional';
import Swiper from 'Components/common/customSwiper';
import { SwiperRefActions } from 'Components/common/customSwiper/interface';
import Image from 'Components/common/image';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import NavigationButtons from 'Components/desktop/navigationButtons';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import useOnScreen from 'Hooks/useOnScreen';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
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

const FunFactsSection = ({
	funFacts,
	poiName = '',
}: {
	funFacts: string[];
	poiName: string;
}) => {
	const containerRef = useRef<HTMLDivElement | null>(null);
	const swiperRef = useRef<SwiperRefActions | null>(null);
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
	};

	const isOnScreen = useOnScreen({ ref: containerRef });
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);
	const isMobile = !PlatformUtils.isDesktop();

	useEffect(() => {
		if (!isViewedEventTracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.DID_YOU_KNOW,
			});
			setIsViewedEventTracked(true);
		}
	}, [isOnScreen, isViewedEventTracked]);

	const cardsList = funFacts?.map((fact, index) => (
		<FunFactCard index={index} fact={fact} onClickSeeMore={handleOpen} />
	));

	return (
		<StyledFunFactsContainer>
			<StyledBgImg
				src={
					'https://cdn-imgix.headout.com/assets/svg/fun-facts-bg.svg'
				}
			/>
			<div ref={containerRef} className='section-container'>
				<div className='section-header'>
					<div className='header-container'>
						<div className='title'>{strings.DID_YOU_KNOW}</div>
						<div className='subtitle'>
							{strings.formatString(
								strings.FUN_FACTS_ABOUT_POI,
								poiName,
							)}
						</div>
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
							slideWidth='25.5rem' // cardWidth+spacing
						>
							{cardsList}
						</Swiper>

						<StyledCardGrid key='grid'>{cardsList}</StyledCardGrid>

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
						<Modal onRequestClose={handleClose} open={modalOpen}>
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
	);
};

export default FunFactsSection;
