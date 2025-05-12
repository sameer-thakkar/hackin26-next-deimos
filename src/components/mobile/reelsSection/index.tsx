import { useEffect, useRef, useState } from 'react';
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

import InstaStory from './components/instaStory';
import ReelWidget from './components/reelsWidget';
import { CITY_STORIES } from './constants';
import StoryHeader from './storyHeader';
import { reelsContainerStyles } from './styles';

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
	const styles = reelsContainerStyles();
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
		const cardOffsetLeft = targetCard.offsetLeft - 16;

		carouselContainer.scrollTo({
			left: cardOffsetLeft,
			behavior: 'instant',
		});

		router.back();
		setReelPopupOpen(false);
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
			<ReelWidget
				carouselRef={carouselRef}
				stories={stories}
				openReelPopup={openReelPopup}
			/>
			<Drawer
				position={'right'}
				customTransition='rtl'
				isOpen={reelPopupOpen}
				customZIndex={1000002}
				fullWidth={true}
				focusTrap={false}
				backdrop={true}
				disablePageScroll={true}
				onClose={closeReelPopup}
				removeWhenClosed
			>
				<div className={styles.reelContainer}>
					<StoryHeader closeReelPopup={closeReelPopup} />
					<InstaStory
						stories={stories}
						reelIndex={reelIndex}
						closeHandler={closeReelPopup}
					/>
				</div>
			</Drawer>
		</div>
	);
};

export default ReelsSection;
