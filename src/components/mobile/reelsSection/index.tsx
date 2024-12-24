import React, { useEffect, useRef, useState } from 'react';
import Stories from 'react-insta-stories';
import type { Story } from 'react-insta-stories/dist/interfaces';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import Drawer from 'Components/common/sideDrawer';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCurrentCity, getCurrentCityCode } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import MobileCarousel from '../mobileCarousel';

import { CITY_STORIES } from './constants';
import { ReelInfoBottomBar } from './infoBar';
import ReelTile from './reelTile';
import { StoryHeader } from './storyHeader';
import { sectionStyles } from './styles';

const SHOW_REEL_POPUP_HASH = 'showReelPopup';
let hasFiredOnce = false;
const ReelsSection = ({
	isContentDrawer,

	showBackgroundGradient = false,
}: {
	isContentDrawer?: boolean;

	showBackgroundGradient?: boolean;
}) => {
	const router = useRouter();
	const sectionRef = useRef<HTMLDivElement | null>(null);
	const carouselRef = useRef<HTMLDivElement | null>(null);
	const [reelPopupOpen, setReelPopupOpen] = useState(false);
	const [reelIndex, setReelIndex] = useState<number>(0);
	const isOnScreen = useOnScreen({
		ref: sectionRef,
		options: {
			threshold: 1,
		},
	});
	const cityDisplayName = useSelector(
		state => getCurrentCity(state)?.displayName,
	);
	const currentCityCode = useSelector(state => getCurrentCityCode(state));
	const styles = sectionStyles();
	useEffect(() => {
		if (isOnScreen && !hasFiredOnce) {
			hasFiredOnce = true;
			trackEvent({
				eventName: ANALYTICS_EVENTS.REELS_SLICE_VIEWED,
				city: cityDisplayName,
			});
		}
	}, [isOnScreen]);

	useEffect(() => {
		const shouldShowOverlay = router.asPath.includes(SHOW_REEL_POPUP_HASH);
		if (!shouldShowOverlay) setReelPopupOpen(shouldShowOverlay);
	}, [router.asPath]);

	const openReelPopup = (index: number) => {
		setReelIndex(index);
		setReelPopupOpen(true);
		trackEvent({
			eventName: ANALYTICS_EVENTS.REEL_ITEM_CLICKED,
			city: cityDisplayName,
			position: isContentDrawer ? 'City Content Drawer' : 'City Section',
			Ranking: index + 1,
		});

		const currentURL = new URL(router.asPath, window.location.origin);
		currentURL.hash = currentURL.hash
			? currentURL.hash + '#' + SHOW_REEL_POPUP_HASH
			: SHOW_REEL_POPUP_HASH;
		router.push(currentURL.toString(), currentURL.toString(), {
			shallow: true,
			scroll: false,
		});
	};
	const closeReelPopup = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.REEL_ITEM_CLOSED,
			city: cityDisplayName,
		});
		//scroll the reelIndex reel into the view
		if (!carouselRef.current) return;
		const carouselContainer = carouselRef.current;
		const cardIndex = reelIndex;
		const cards = Array.from(carouselContainer.children) as HTMLElement[];

		if (cardIndex < 0 || cardIndex >= cards.length) {
			return;
		}

		const targetCard = cards[cardIndex];
		const cardOffsetLeft = targetCard.offsetLeft - 16; // Position of the card relative to the container

		carouselContainer.scrollTo({
			left: cardOffsetLeft,
			behavior: 'instant',
		});

		router.back();
	};

	const onNextReel = () => {
		if (reelIndex < stories.length - 1)
			setReelIndex(index =>
				index < stories.length - 1 ? index + 1 : index,
			);
		else closeReelPopup();
	};
	const onPreviousReel = () => {
		setReelIndex(index => (index > 0 ? index - 1 : index));
	};
	const containerClassname = showBackgroundGradient ? 'gradient' : '';
	const stories = CITY_STORIES?.[currentCityCode] ?? [];
	if (stories.length === 0) return null;
	return (
		<div
			className={cx(styles.sectionContainer, containerClassname)}
			ref={sectionRef}
		>
			<Text
				as='h2'
				className={
					styles.sectionTitle + ' core-section-header-container'
				}
				marginBottom={'space.16'}
			>
				{strings.STEAL_RECOMMENDATIONS_FROM_EXPERTS}
			</Text>
			<MobileCarousel ref={carouselRef} gridSpace='small'>
				{stories.map((story, index) => (
					<ReelTile
						key={index}
						poster={story[0].poster}
						openReelPopup={() => openReelPopup(index)}
						creatorId={story[0].creatorInfo.instaId}
					/>
				))}
			</MobileCarousel>
			<Drawer
				position={'right'}
				customTransition='rtl'
				isOpen={reelPopupOpen}
				customZIndex={100002}
				fullWidth={true}
				focusTrap={false}
				backdrop={true}
				disablePageScroll={true}
				onClose={closeReelPopup}
				removeWhenClosed
			>
				<div className={styles.reelContainer}>
					<StoryHeader closeReelPopup={closeReelPopup} />
					<Stories
						stories={stories[reelIndex] as Story[]}
						defaultInterval={1500}
						width={'100%'}
						height={'100%'}
						onNext={onNextReel}
						onPrevious={onPreviousReel}
						progressContainerStyles={{
							marginTop: '45px',
							width: '100%',
							padding: '0 1rem',
						}}
						progressWrapperStyles={{
							borderRadius: '12px',
							backgroundColor: 'rgba(255, 255, 255, 0.3)',
							height: '4px',
							overflow: 'hidden',
						}}
					/>
					<ReelInfoBottomBar
						profileImageUrl={
							stories[reelIndex][0].creatorInfo.profileImage
						}
						name={stories[reelIndex][0].creatorInfo.name}
						instaId={stories[reelIndex][0].creatorInfo.instaId}
					/>
				</div>
			</Drawer>
		</div>
	);
};

export default ReelsSection;
