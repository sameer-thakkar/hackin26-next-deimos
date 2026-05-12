import React, { useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';
import { LightningIcon } from 'Assets/svg/tipsNotch';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';

import colors from 'Static/typography/colors';

import Conditional from '../conditional';
import FeedSectionHeader from '../feedSectionHeader';
import LH3 from '../localizedTags/localizedHeading3';
import RenderOneOf from '../renderOneOf';

import {
	ModalWrapper,
	StyledCardGrid,
	StyledContainer,
	StyledDrawerWrapper,
	StyledMwebCarousel,
} from './styles';
import TipsCard from './tipsCard';

const Swiper = dynamic(() =>
	import(
		/* webpackChunkName: "CustomSwiper" */ '@headout/espeon/components/common/CustomSwiper'
	).then(module => module.Swiper),
);
const Modal = dynamic(
	() => import(/* webpackChunkName: "Modal" */ '../modal'),
	{ ssr: false },
);
const NavigationButtons = dynamic(
	() =>
		import(
			/* webpackChunkName: "NavigationButtons" */ 'Components/desktop/navigationButtons'
		),
);
const PopUpSlide = dynamic(
	() =>
		import(
			/* webpackChunkName: "popUpSlide" */ 'Components/mobile/popUpSlide'
		),
);

type TProps = {
	tipsList: { content: string }[];
};

const ProTipsSection = ({ tipsList }: TProps) => {
	const intl = useIntlAdapter();
	const swiperRef = useRef<TSwiperRefActions | null>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	const [modalOpenIndex, setModalOpenIndex] = useState<number | null>(null);
	const [modalOpen, setModalOpen] = useState<boolean>(false);
	const handleClose = () => {
		setModalOpen(false);
		setModalOpenIndex(null);
	};
	const handleOpen = (index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.POPUP_SHOWN,
			[ANALYTICS_PROPERTIES.POPUP_TYPE]:
				ANALYTICS_PROPERTIES.POPUP_VARIANT.PRO_TIP,
		});
		setModalOpen(true);
		setModalOpenIndex(index);
	};

	const isMobile = !PlatformUtils.isDesktop();

	const onScrollIntoView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.PRO_TIPS,
			),
		[],
	);

	const cardsList = tipsList.map(({ content }, index) => (
		<TipsCard
			key={index}
			index={index}
			rank={index + 1}
			content={content}
			onClickSeeMore={handleOpen}
		/>
	));

	return (
		<StyledContainer id='pro-tips-section'>
			<div className='section-container'>
				<div className='section-header-container'>
					<FeedSectionHeader
						title={intl.t('PRO_TIPS_TO_PICK')}
						headingType={'h2'}
						onScrollIntoView={onScrollIntoView}
					>
						<Conditional if={!isMobile && cardsList.length > 3}>
							<NavigationButtons
								showLeftArrow={showLeftArrow}
								showRightArrow={showRightArrow}
								prevSlide={swiperRef.current?.prevSlide}
								nextSlide={swiperRef.current?.nextSlide}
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
						<Swiper
							key='swiper'
							slidesToScrollBy={1}
							slidesToShow={3}
							swiperRef={swiperRef}
							onSlideChanged={onSlideChanged}
							nextPrevControlPosX={'-0.8rem'}
							slideWidth='25.5rem' // cardWidth+spacing
							isMobile={isMobile}
						>
							{cardsList}
						</Swiper>

						<StyledCardGrid key='grid'>{cardsList}</StyledCardGrid>

						<StyledMwebCarousel key='mweb'>
							{cardsList}
						</StyledMwebCarousel>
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
										<div className='rank-container'>
											<LightningIcon
												fill={colors.PURPS}
											/>
											<LH3>
												{modalOpenIndex < 9 ? '0' : ''}
												{modalOpenIndex + 1}
											</LH3>
										</div>
										<button onClick={handleClose}>
											<CloseIcon className='close-icon' />
										</button>
									</div>
									<div className='popup-body'>
										<p className='popup-description'>
											{tipsList[modalOpenIndex].content}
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
											<div className='rank-container'>
												<LightningIcon
													fill={colors.PURPS}
												/>
												<LH3>
													{modalOpenIndex < 9
														? '0'
														: ''}
													{modalOpenIndex + 1}
												</LH3>
											</div>
											<button onClick={handleClose}>
												<CloseIcon className='close-icon' />
											</button>
										</div>
										<div className='modal-body'>
											<p className='modal-description description'>
												{
													tipsList[modalOpenIndex]
														.content
												}
											</p>
										</div>
									</div>
								)}
							</Modal>
						</ModalWrapper>
					</RenderOneOf>
				</div>
			</div>
		</StyledContainer>
	);
};

export default ProTipsSection;
