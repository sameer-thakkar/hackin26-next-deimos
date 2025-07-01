import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Alignment, Fit, Layout } from '@rive-app/react-canvas';

import type { IHolidayThemingProps } from './interface';
import { galleryRiveDesktopStyles, galleryRiveMobileStyles } from './styles';
import { getActiveHolidayTheme } from './utils';

const ParticleAnimation = dynamic(
	() => import('Components/common/holidayTheming/particleAnimation'),
	{
		ssr: false,
	},
);

const RiveFrame = dynamic(() => import('Components/common/riveFrame'), {
	ssr: false,
});

const HolidayTheming: React.FC<IHolidayThemingProps> = ({
	isMobile = false,
	country,
	primaryCollectionId,
}) => {
	const activeHoliday = useMemo(
		() => getActiveHolidayTheme(country, primaryCollectionId),
		[country, primaryCollectionId],
	);

	if (!activeHoliday?.illustration) return null;

	const illustrationConfig = isMobile
		? activeHoliday.illustration.mobile ??
		  activeHoliday.illustration.desktop
		: activeHoliday.illustration.desktop;

	if (!illustrationConfig) return null;

	if (illustrationConfig.illustrationType === 'animation') {
		return (
			<>
				<RiveFrame
					src={illustrationConfig.assetUrl}
					stateMachines='State Machine 1'
					artboard={illustrationConfig.artboard}
					layout={
						new Layout({
							fit: isMobile ? Fit.Cover : Fit.FitWidth,
							alignment:
								illustrationConfig.anchor === 'top'
									? Alignment.TopCenter
									: Alignment.BottomCenter,
						})
					}
					className={
						isMobile
							? galleryRiveMobileStyles
							: galleryRiveDesktopStyles
					}
				/>
			</>
		);
	}

	if (illustrationConfig.illustrationType === 'particle') {
		const {
			assetUrl,
			count,
			origin,
			minAssetSize,
			animationDurationInSeconds,
		} = illustrationConfig;

		return (
			<ParticleAnimation
				assetUrl={assetUrl}
				count={count}
				origin={origin}
				minAssetSize={minAssetSize}
				animationDurationInSeconds={animationDurationInSeconds}
			/>
		);
	}

	return null;
};

export default HolidayTheming;
