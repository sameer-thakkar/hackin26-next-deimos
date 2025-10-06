import { useEffect, useState } from 'react';

import { Box, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { BannerBg, TouchSvg } from 'Assets/svg/ltt/BannerBg';

import { useElementPresence } from 'Hooks/useElementPresence';
import { useResizeObserverForElement } from 'Hooks/useResizeObserver';
import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

// Common styles that are shared between mobile and desktop
const commonBannerStyles = {
	background: '#041B22',
	borderBottom: '1px solid #FFFFFF33',
	paddingY: 'space.10',
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	boxShadow: '0px 1px 8.02px 0px #1111110D',
} as const;

const backgroundImageStyles = {
	position: 'absolute' as const,
	top: '0',
	left: '0',
	width: '100%',
	height: '100%',
} as const;

const textStyles = {
	position: 'relative' as const,
} as const;

// Mobile banner component
const MobileBanner = ({
	hasSeatmapIframeLoadedOnce,
	isVisible,
}: {
	hasSeatmapIframeLoadedOnce: boolean;
	isVisible: boolean;
}) => (
	<Box
		className={css({
			...commonBannerStyles,
			position: 'absolute',
			top: 0,
			left: 0,
			right: 0,
			width: '100%',
			transition:
				'transform 0.3s ease-in-out 0.8s, opacity 0.3s ease-in-out',
			transform: !hasSeatmapIframeLoadedOnce
				? 'translateY(-100%)'
				: isVisible
				? 'translateY(0)'
				: 'translateY(-100%)',
			opacity: isVisible ? 1 : 0,
		})}
	>
		<TouchSvg />
		<BannerBg className={css(backgroundImageStyles)} />
		<Text
			as='p'
			color='white'
			textStyle='ui.label.regular.heavy'
			className={css(textStyles)}
		>
			{strings.VIEW_FROM_SEATS.MWEB_BANNER}
		</Text>
	</Box>
);

// Desktop banner component
const DesktopBanner = ({
	hasSeatmapIframeLoadedOnce,
	isVisible,
}: {
	hasSeatmapIframeLoadedOnce: boolean;
	isVisible: boolean;
}) => (
	<Box
		className={css({
			...commonBannerStyles,
			position: 'absolute',
			top: hasSeatmapIframeLoadedOnce ? '100px' : '0px',
			left: 'calc(50% - 125px)',
			transform: 'translateX(-50%)',
			paddingX: 'space.14',
			borderRadius: 'radius.8',
			transition: 'top 0.3s ease-in-out 0.8s, opacity 0.3s ease-in-out',
			width: 'fit-content',
			gap: 'space.4',
			opacity: isVisible ? 1 : 0,
		})}
	>
		<TouchSvg />
		<BannerBg className={css(backgroundImageStyles)} />
		<Text
			color='white'
			className={css(textStyles)}
			textStyle='ui.label.medium.heavy'
		>
			{strings.VIEW_FROM_SEATS.DWEB_BANNER}
		</Text>
	</Box>
);

export const VfsBanner = ({
	hasSeatmapIframeLoadedOnce,
}: {
	hasSeatmapIframeLoadedOnce: boolean;
}) => {
	const [isVisible, setIsVisible] = useState(false);
	const [shouldRender, setShouldRender] = useState(false);
	const isDesktop = PlatformUtils.isDesktop();

	const { exists: isCalendarOpen } = useElementPresence(
		'.calendar-main-wrapper',
	);
	const { element: timeDrawerElement } = useElementPresence(
		'#seats-selection-drawer-overlay',
	);
	const timeDrawerHeight = useResizeObserverForElement(timeDrawerElement);

	useEffect(() => {
		// Only show banner when iframe is loaded AND calendar is closed
		if (
			hasSeatmapIframeLoadedOnce &&
			!isCalendarOpen &&
			!timeDrawerHeight
		) {
			setIsVisible(true);
			setShouldRender(true);
			const timer = setTimeout(() => {
				setIsVisible(false);
				// Remove from DOM after transition completes
				setTimeout(() => {
					setShouldRender(false);
				}, 300); // Match the transition duration
			}, 5000);

			return () => clearTimeout(timer);
		}
	}, [hasSeatmapIframeLoadedOnce, isCalendarOpen, timeDrawerHeight]);

	if (!shouldRender) {
		return null;
	}

	return isDesktop ? (
		<DesktopBanner
			hasSeatmapIframeLoadedOnce={hasSeatmapIframeLoadedOnce}
			isVisible={isVisible}
		/>
	) : (
		<MobileBanner
			hasSeatmapIframeLoadedOnce={hasSeatmapIframeLoadedOnce}
			isVisible={isVisible}
		/>
	);
};
