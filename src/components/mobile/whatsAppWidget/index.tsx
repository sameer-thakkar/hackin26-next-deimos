import Image from 'next/image';

import { Button, Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import MessageCards from 'Components/mobile/whatsAppWidget/components/messageCards';

import { WhatsappBgBottomLeft } from 'Assets/svg/whatsapp-bg-bottom-left';
import { WhatsappBgTopRight } from 'Assets/svg/whatsapp-bg-top-right';

import { trackEvent, trackSectionViews } from 'Utils/analytics';

import { ANALYTICS_EVENTS, CITY_PAGE } from 'Constants/analytics';

import WhatsAppIcon from 'Static/svg/whatsapp-icon.svg';

import 'swiper/css';
import 'swiper/css/autoplay';

import { WHATSAPP_BOOSTERS, WHATSAPP_DUBAI_COMMUNITY_URL } from './constants';
import { whatsAppWidgetStyles } from './styles';

const WhatsAppWidget = () => {
	const styles = whatsAppWidgetStyles();

	const onCtaClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.TOFU_WHATSAPP_WIDGET.CTA_CLICKED,
		});
	};

	return (
		<div className={styles.whatsappContainer}>
			<div className={styles.wrapperContainer}>
				<div className={styles.wrapper}>
					<WhatsappBgTopRight className={styles.whatsappBgTopRight} />
					<WhatsappBgBottomLeft
						className={styles.whatsappBgBottomLeft}
					/>
					<TrackScrollIntoView
						callback={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.WHATSAPP_WIDGET,
						)}
					>
						<section
							className={cx(
								styles.topContainer,
								'core-section-header-container',
							)}
						>
							<div className={styles.header}>
								<Text className={styles.headingTitle} as='h2'>
									Dubai's best-kept secrets, shared by locals
								</Text>

								<div className={styles.imageWrapper}>
									<Image
										src={WhatsAppIcon}
										alt='WhatsApp icon'
										layout='fill'
										objectFit='contain'
									/>
								</div>
							</div>
							<div className={styles.boosters}>
								{WHATSAPP_BOOSTERS.map(
									({ icon: SvgIcon, label }, key) => (
										<div
											key={key}
											className={styles.booster}
										>
											<SvgIcon />
											<Text
												as='p'
												textStyle={
													'Semantics/UI Label/Medium'
												}
												className={styles.boosterLabel}
											>
												{label}
											</Text>
										</div>
									),
								)}
							</div>
						</section>
					</TrackScrollIntoView>
					<MessageCards />
					<div className={styles.ctaWrapper}>
						<Button
							primaryText={'Join WhatsApp community'}
							as='anchor'
							href={WHATSAPP_DUBAI_COMMUNITY_URL}
							target='_blank'
							btnType='black'
							iconPosition='leading'
							onClick={onCtaClick}
							size={'small'}
							variant='primary'
							aria-label='join-whatsapp-community'
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export default WhatsAppWidget;
