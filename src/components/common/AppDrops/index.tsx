import React, { useEffect, useRef } from 'react';

import { Button, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { cx } from '@headout/pixie/css';

import { DiscountTag } from 'Components/common/AppDrops/components/DiscountTag';
import { DownloadAppNudge } from 'Components/common/AppDrops/components/DownloadAppNudge';
import { Steps } from 'Components/common/AppDrops/components/Steps';
import {
	DROPS_MOBILE_BANNER_LINK,
	DROPS_RIVE_URI,
} from 'Components/common/AppDrops/constants';
import dropBannerStyle from 'Components/common/AppDrops/styles';

import { useRive } from 'Hooks/useRive';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { TrackScrollIntoView } from '../trackInViewWrapper';

export const DropsBanner = () => {
	const translations = strings.DROPS;
	const isMobile = !PlatformUtils.isDesktop();
	const observerRef = useRef<MutationObserver | null>(null);

	const { RiveComponent, isLoading, isError, rive } = useRive({
		src: DROPS_RIVE_URI,
		autoplay: true,
	});

	const hasTracked = useRef(false);

	useEffect(() => {
		if (rive && typeof document !== 'undefined') {
			const observerCallback = (mutations: MutationRecord[]) => {
				for (const mutation of mutations) {
					if (mutation.type !== 'childList') return;
					const exitModalExists =
						document.querySelectorAll(
							'.core-modal-container, .core-modal-content',
						)?.length > 0;

					if (exitModalExists) {
						rive.pause();
					} else {
						rive.play();
					}
				}
			};

			observerRef.current = new MutationObserver(observerCallback);

			observerRef.current.observe(document.body, {
				childList: true,
				subtree: true,
			});
		}

		return () => {
			if (observerRef.current) {
				observerRef.current.disconnect();
			}
		};
	}, [rive]);

	useEffect(() => {
		if (!hasTracked.current) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.DROPS_BANNER_SHOWN,
				[ANALYTICS_PROPERTIES.BANNER_TYPE]: 'Banner',
				[ANALYTICS_PROPERTIES.QR_CODE_SHOWN]: !isMobile
					? 'TRUE'
					: 'FALSE',
				[ANALYTICS_PROPERTIES.DOWNLOAD_CTA_SHOWN]: isMobile
					? 'TRUE'
					: 'FALSE',
			});
			hasTracked.current = true;
		}
	}, [isMobile]);

	const handleOpenMobileBanner = () => {
		window.open(DROPS_MOBILE_BANNER_LINK, '_blank');
		trackEvent({
			eventName: ANALYTICS_EVENTS.DROPS_BANNER_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Download',
		});
	};

	return (
		<TrackScrollIntoView
			callback={trackSectionViews(
				ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
				CITY_PAGE.DROPS_BANNER,
			)}
		>
			<div className='core-section-header-container'>
				<div
					className={`${cx(
						dropBannerStyle.bannerContainer,
						dropBannerStyle.expandedContainer,
					)}`}
				>
					<div
						data-testid='qaid-drops-banner'
						className={dropBannerStyle.bannerContent}
					>
						<Conditional if={isMobile}>
							<div
								data-testid='qaid-drops-banner-mobile-section'
								className={dropBannerStyle.mobileSection}
							>
								<div
									className={
										dropBannerStyle.leftSectionAppNudge
									}
								>
									<Text
										as='h3'
										className={
											dropBannerStyle.titleAppNudge
										}
										data-testid='qaid-drops-banner-mobile-title'
									>
										{translations.DOWNLOAD_APP_NUDGE.TITLE}
									</Text>
									<Steps />
								</div>
								<Button
									data-testid='qaid-drops-banner-mobile-cta'
									as={'button'}
									className={dropBannerStyle.ctaButton}
									btnType='black'
									variant={'primary'}
									size='medium'
									primaryText={translations.CTA_BUTTON_MOBILE}
									onClick={handleOpenMobileBanner}
								/>
							</div>
						</Conditional>
						<div
							data-testid='qaid-drops-banner-left-section'
							className={dropBannerStyle.leftSection}
						>
							<DiscountTag isMobile={isMobile} />
							<Text
								data-testid='qaid-drops-banner-title'
								as='h1'
								className={`${dropBannerStyle.title({
									isMobile,
								})}`}
							>
								{translations.TITLE}
							</Text>
							<Text
								data-testid='qaid-drops-banner-subtitle'
								as='p'
								className={dropBannerStyle.subtitle({
									isMobile,
								})}
							>
								{translations.SUBTITLE}
							</Text>
							<Conditional if={!isMobile}>
								<DownloadAppNudge />
							</Conditional>
						</div>
						<div
							data-testid='qaid-drops-banner-right-section'
							className={cx(
								dropBannerStyle.rightSection,
								!isMobile &&
									dropBannerStyle.expandedRightSection,
							)}
						>
							<Conditional if={!isLoading && !isError}>
								<RiveComponent height='342px' width='596px' />
							</Conditional>
						</div>
					</div>
				</div>
			</div>
		</TrackScrollIntoView>
	);
};

export default DropsBanner;
