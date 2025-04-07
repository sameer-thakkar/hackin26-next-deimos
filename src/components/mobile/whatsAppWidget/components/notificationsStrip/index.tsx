import { Text } from '@headout/eevee';

import type { TSwiperDirection } from 'Components/mobile/whatsAppWidget/components/messageCards/types';
import { NOTIFICATIONS } from 'Components/mobile/whatsAppWidget/constants';

import BellSvg from 'Assets/svg/bell';

import WhatsAppBgImage from 'Static/svg/whatsapp-bg.svg';
import colors from 'Static/typography/colors';

import { notificationsStripStyles } from './styles';

const NotificationsStrip = ({
	animationDirection,
	currentNotificationsIndex,
}: {
	animationDirection: TSwiperDirection;
	currentNotificationsIndex: number;
}) => {
	const styles = notificationsStripStyles({
		isGlideDown: animationDirection === 'Left',
	});

	return (
		<section className={styles.wrapper}>
			<div
				style={
					{
						'--WhatsAppBgImage': `url(${WhatsAppBgImage})`,
					} as React.CSSProperties
				}
				className={styles.backgroundImage}
			/>
			<div className={styles.horizontalLine} />
			<div className={styles.notificationsWrapper}>
				<div
					key={currentNotificationsIndex}
					className={styles.notification}
				>
					<div className={styles.bellContainer}>
						<BellSvg />
					</div>
					<Text
						as='label'
						color={colors.BLACK}
						textStyle={'Semantics/UI Label/Small'}
						className={styles.notificationLabel}
					>
						{NOTIFICATIONS[currentNotificationsIndex]}
					</Text>
				</div>
			</div>
			<div className={styles.reversedHorizontalLine} />
		</section>
	);
};

export default NotificationsStrip;
