import { useRef, useState } from 'react';
import { Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as TSwiper } from 'swiper/types';

import MessageCard from 'Components/mobile/whatsAppWidget/components/messageCard';
import NotificationsStrip from 'Components/mobile/whatsAppWidget/components/notificationsStrip';
import {
	MESSAGE_CARDS_DATA,
	SWIPER_SLIDE_WIDTH,
} from 'Components/mobile/whatsAppWidget/constants';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { messageCardsStyles } from './styles';
import type { TSwiperDirection } from './types';

const MessageCards = () => {
	const styles = messageCardsStyles();
	const messageCardsRef = useRef(null);
	const isUserInteracting = useRef(false);

	const [notificationAnimationDirection, setNotificationAnimationDirection] =
		useState<TSwiperDirection>('Right');
	const [currentNotificationsIndex, setCurrentNotificationsIndex] =
		useState(0);

	const isIntersecting = useOnScreen({
		ref: messageCardsRef,
		options: {
			threshold: 0.5,
		},
	});

	const onSlideChanged = (swiper: TSwiper | any) => {
		if (!isIntersecting) return;
		const isAuto = swiper?.autoplay?.running && !isUserInteracting.current;
		const { realIndex: currentIndex, previousRealIndex } = swiper;
		const totalSlides = MESSAGE_CARDS_DATA.length;

		if (currentIndex === previousRealIndex) return;

		let direction: TSwiperDirection = 'Right';
		if (
			(currentIndex < previousRealIndex &&
				!(
					previousRealIndex === totalSlides - 1 && currentIndex === 0
				)) ||
			(previousRealIndex === 0 && currentIndex === totalSlides - 1)
		) {
			direction = 'Left';
		}

		setNotificationAnimationDirection(direction);
		setCurrentNotificationsIndex(currentIndex);

		trackEvent({
			eventName:
				ANALYTICS_EVENTS.TOFU_WHATSAPP_WIDGET.MESSAGE_CARD_SCROLL,
			[ANALYTICS_PROPERTIES.DIRECTION]: direction,
			[ANALYTICS_PROPERTIES.SCROLL_TYPE]: isAuto ? 'Auto' : 'Manual',
			[ANALYTICS_PROPERTIES.THEME]:
				MESSAGE_CARDS_DATA?.[currentIndex]?.theme,
		});
	};

	const handleUserInteraction = () => {
		isUserInteracting.current = true;
		setTimeout(() => (isUserInteracting.current = false), 500);
	};

	return (
		<>
			<NotificationsStrip
				animationDirection={notificationAnimationDirection}
				currentNotificationsIndex={currentNotificationsIndex}
			/>

			<div ref={messageCardsRef} className={styles.messageCardsContainer}>
				<Swiper
					wrapperClass={styles.wrapper}
					direction='horizontal'
					autoplay={{ delay: 7000, disableOnInteraction: false }}
					speed={200}
					loop={true}
					spaceBetween={12}
					centeredSlides={true}
					modules={[Autoplay]}
					centeredSlidesBounds={true}
					slidesPerView={'auto'}
					onSlideChange={onSlideChanged}
					onTouchStart={handleUserInteraction}
					onTouchEnd={handleUserInteraction}
				>
					{MESSAGE_CARDS_DATA.map((messageData, key) => (
						<SwiperSlide
							style={{ width: SWIPER_SLIDE_WIDTH }}
							key={key}
						>
							<MessageCard {...messageData} />
						</SwiperSlide>
					))}
				</Swiper>
			</div>
		</>
	);
};

export default MessageCards;
