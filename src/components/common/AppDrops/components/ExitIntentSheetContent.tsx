import React from 'react';

import { Button, Text } from '@headout/eevee';

import { DiscountTag } from 'Components/common/AppDrops/components/DiscountTag';
import { Steps } from 'Components/common/AppDrops/components/Steps';
import {
	DROPS_MOBILE_EXIT_INTENT_LINK,
	DROPS_RIVE_URI,
} from 'Components/common/AppDrops/constants';
import dropBannerStyle from 'Components/common/AppDrops/styles';
import type { TExitIntentBottomSheetContentProps } from 'Components/common/AppDrops/types';

import { useRive } from 'Hooks/useRive';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const ExitIntentBottomSheetContent = ({
	onClose,
}: TExitIntentBottomSheetContentProps) => {
	const { RiveComponent, isLoading, isError } = useRive({
		src: DROPS_RIVE_URI,
		autoplay: true,
	});

	const translations = strings.DROPS.DOWNLOAD_APP_NUDGE;

	const handleDownloadApp = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.DROPS_BANNER_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Download',
		});
		window.open(
			DROPS_MOBILE_EXIT_INTENT_LINK,
			'_blank',
			'noopener,noreferrer',
		);
	};

	const handleNotNow = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.DROPS_BANNER_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Not Now',
		});
		if (onClose) {
			onClose();
		}
	};

	return (
		<div
			data-testid='qaid-drops-banner-exit-intent-bottom-sheet-content'
			className={dropBannerStyle.exitIntentBottomSheetContent}
		>
			<DiscountTag isMobile={true} variant='exitIntent' />

			<div
				data-testid='qaid-drops-banner-exit-intent-bottom-sheet-content-animation-container'
				className={dropBannerStyle.exitIntentAnimationContainer}
			>
				{!isLoading && !isError && <RiveComponent />}
			</div>

			<Text
				data-testid='qaid-drops-banner-exit-intent-bottom-sheet-content-heading'
				as='h1'
				className={dropBannerStyle.exitIntentHeadingMargin}
				textStyle={'Semantics/Heading/Small'}
				color={'core.candy.800'}
			>
				{strings.DROPS.EXIT_INTENT.TITLE}
			</Text>

			<Text
				as='p'
				data-testid='qaid-drops-banner-exit-intent-bottom-sheet-content-description'
				className={dropBannerStyle.exitIntentDescriptionMargin}
				textStyle={'Semantics/Para/Small'}
				color={'semantic.text.grey.2'}
			>
				{strings.DROPS.EXIT_INTENT.DESCRIPTION}
			</Text>

			{/* Steps Section */}
			<div
				data-testid='qaid-drops-banner-exit-intent-bottom-sheet-content-steps-section'
				className={dropBannerStyle.exitIntentStepsMarginTop}
			>
				<Text
					data-testid='qaid-drops-banner-exit-intent-bottom-sheet-content-steps-section-title'
					as='h3'
					className={dropBannerStyle.titleAppNudge}
					textStyle={'Semantics/Tags/Booster'}
					color={'core.candy.800'}
				>
					{translations.TITLE}
				</Text>
				<Steps showHighlightedTextLine={true} />
			</div>

			<div
				data-testid='qaid-drops-banner-exit-intent-bottom-sheet-content-button-container'
				className={dropBannerStyle.exitIntentButtonContainer}
			>
				<Button
					data-testid='qaid-drops-banner-exit-intent-bottom-sheet-content-download-app-button'
					as='button'
					variant='primary'
					size='small'
					btnType='black'
					primaryText={strings.DROPS.EXIT_INTENT.DOWNLOAD_APP}
					onClick={handleDownloadApp}
				/>
				<Button
					data-testid='qaid-drops-banner-exit-intent-bottom-sheet-content-not-now-button'
					as='button'
					variant='tertiary'
					size='small'
					btnType='black'
					primaryText={strings.DROPS.EXIT_INTENT.NOT_NOW}
					onClick={handleNotNow}
				/>
			</div>
		</div>
	);
};

export default ExitIntentBottomSheetContent;
