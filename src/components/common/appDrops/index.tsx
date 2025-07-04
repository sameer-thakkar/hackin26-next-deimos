import React, { useEffect, useLayoutEffect, useRef } from 'react';

import { Button, Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';
import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { useRive } from 'Hooks/useRive';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { DiscountTag } from './components/DiscountTag';
import { DownloadAppNudge } from './components/DownloadAppNudge';
import {
	CITY_WISE_LABELS,
	DEFAULT_PRICE,
	DROPS_FALLBACK_LINK,
	DROPS_IMAGE_URLS,
	DROPS_MOBILE_BANNER_LINK,
	DROPS_RIVE_URI,
} from './constants';
import {
	animatedNudgeContainer,
	bannerContainer,
	bannerContent,
	ctaButton,
	DWEB_LEFT_BOTTOM_SECTION_BG,
	DWEB_RIGHT_SECTION_BG,
	leftSection,
	mobileRiveContainer,
	nudgeVisible,
	rightSection,
	riveBlendingBG,
	subtitle,
	title,
} from './styles';
import { type TDropsComponentProps } from './types';
import { setRiveExperienceNames } from './utils';

export const DropsBanner = ({ cityCode }: TDropsComponentProps) => {
	const translations = strings.DROPS;
	const isMobile = !PlatformUtils.isDesktop();
	const nudgeRef = useRef<HTMLDivElement>(null);
	const { RiveComponent, isLoading, isError, rive } = useRive({
		src: DROPS_RIVE_URI,
		artboard: isMobile ? `mWeb_${cityCode}_Banner` : `dWeb_${cityCode}`,
		stateMachines: 'State Machine 1',
		autoplay: true,
	});

	const hasTracked = useRef(false);
	const observerRef = useRef<MutationObserver | null>(null);

	useLayoutEffect(() => {
		setRiveExperienceNames(rive, cityCode, strings, isMobile);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cityCode, rive]);

	const handleBannerInView = () => {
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
	};

	useEffect(() => {
		if (rive && typeof document !== 'undefined') {
			const observerCallback = (mutations: MutationRecord[]) => {
				for (const mutation of mutations) {
					if (
						mutation.type === 'childList' ||
						mutation.type === 'attributes'
					) {
						const hasOverflowHidden =
							document.body.classList.contains('overflow-hidden');

						if (hasOverflowHidden) {
							// is used by the exit intent modal
							rive.pause();
						} else {
							rive.play();
						}
					}
				}
			};

			observerRef.current = new MutationObserver(observerCallback);

			observerRef.current.observe(document.body, {
				childList: true,
				subtree: true,
				attributes: true,
				attributeFilter: ['class'],
			});
		}

		return () => {
			if (observerRef.current) {
				observerRef.current.disconnect();
			}
		};
	}, [rive]);

	const handleOpenMobileBanner = () => {
		const link =
			DROPS_MOBILE_BANNER_LINK[
				cityCode as keyof typeof DROPS_MOBILE_BANNER_LINK
			] ?? DROPS_FALLBACK_LINK;
		window.open(link, '_blank', 'noopener,noreferrer');
		trackEvent({
			eventName: ANALYTICS_EVENTS.DROPS_BANNER_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.PLATFORM_NAME]: 'Mobile',
			[ANALYTICS_PROPERTIES.BANNER_TYPE]: 'Banner',
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Download',
		});
	};

	return (
		<TrackScrollIntoView callback={handleBannerInView}>
			<div className={`${bannerContainer} core-section-header-container`}>
				<div className={bannerContent}>
					<Conditional if={isMobile}>
						<Button
							as={'button'}
							className={ctaButton}
							btnType='white'
							variant={'primary'}
							size='medium'
							primaryText={translations.CTA_BUTTON_MOBILE}
							onClick={handleOpenMobileBanner}
						/>
					</Conditional>
					<div className={leftSection}>
						<DiscountTag />
						<Text
							as='h1'
							className={title}
							textStyle={
								isMobile ? 'heading.medium' : 'display.regular'
							}
							color={'core.candy.700'}
						>
							{strings.formatString(
								translations.TITLE,
								CITY_WISE_LABELS?.[
									cityCode as keyof typeof CITY_WISE_LABELS
								]?.price ?? DEFAULT_PRICE,
							)}
						</Text>
						<Text
							as='p'
							className={subtitle}
							textStyle={
								isMobile ? 'para.regular' : 'para.medium'
							}
							color={'semantic.text.grey.2'}
						>
							{strings.formatString(
								translations.SUBTITLE,
								CITY_WISE_LABELS?.[
									cityCode as keyof typeof CITY_WISE_LABELS
								]?.city ?? '',
							)}
						</Text>
						<Conditional if={!isMobile}>
							<div
								ref={nudgeRef}
								className={cx(
									animatedNudgeContainer,
									nudgeVisible,
								)}
							>
								<DownloadAppNudge cityCode={cityCode} />
							</div>
						</Conditional>
					</div>
					<Conditional if={!isLoading && !isError && !isMobile}>
						<div className={rightSection}>
							<RiveComponent height='366px' width='588px' />
						</div>
					</Conditional>
				</div>
				<Conditional if={!isMobile}>
					<Image
						url={DROPS_IMAGE_URLS.DWEB_RIGHT_SECTION_BG}
						alt='Drops Web Banner Section BG'
						width={524}
						height={366}
						className={DWEB_RIGHT_SECTION_BG}
					/>
					<div className={DWEB_LEFT_BOTTOM_SECTION_BG}></div>
				</Conditional>
				<Conditional if={!isLoading && !isError && isMobile}>
					<div className={mobileRiveContainer}>
						<RiveComponent />
					</div>
					<div className={riveBlendingBG} />
				</Conditional>
			</div>
		</TrackScrollIntoView>
	);
};

export default DropsBanner;
