import React from 'react';

import { Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { Image } from '@headout/espeon/components/common/Image';
import { cx } from '@headout/pixie/css';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useRive } from 'Hooks/useRive';

import { strings } from 'Constants/strings';

import { CurvedSeparator } from '../assets/curvedSeperator';
import { DROPS_EXIT_INTENT_QR_CODE_URL, DROPS_RIVE_URI } from '../constants';
import dropBannerStyle from '../styles';
import type { TExitIntentDialogContentProps } from '../types';

import { DiscountTag } from './DiscountTag';
import { Steps } from './Steps';

const ExitIntentDialogContent = ({
	onClose,
	isVisible = true,
}: TExitIntentDialogContentProps) => {
	const { RiveComponent, isLoading, isError } = useRive({
		src: DROPS_RIVE_URI,
		autoplay: true,
	});

	const handleClose = () => {
		onClose?.();
	};

	const translations = strings.DROPS.DOWNLOAD_APP_NUDGE;

	return (
		<div
			data-testid='qaid-drops-banner-exit-intent-dialog-content'
			className={cx(
				dropBannerStyle.dialogPopupContainer,
				isVisible
					? dropBannerStyle.dialogPopupVisible
					: dropBannerStyle.dialogPopupHidden,
			)}
			role='document'
		>
			<button
				data-testid='qaid-drops-banner-exit-intent-dialog-content-close-button'
				className={dropBannerStyle.dialogCloseButton}
				onClick={handleClose}
				aria-label='Close popup'
			>
				<CloseIcon width={16} height={16} strokeWidth={2} />
			</button>

			<div
				data-testid='qaid-drops-banner-exit-intent-dialog-content-gradient-top-section'
				className={dropBannerStyle.dialogGradientTopSection}
			>
				<div
					data-testid='qaid-drops-banner-exit-intent-dialog-content-flex-display'
					className={dropBannerStyle.dialogFlexDisplay}
				>
					<div
						data-testid='qaid-drops-banner-exit-intent-dialog-content-popup-content'
						className={dropBannerStyle.dialogPopupContent}
					>
						<DiscountTag isMobile={false} variant='dialog' />
						<Text
							as='h1'
							data-testid='qaid-drops-banner-exit-intent-dialog-content-title'
							className={dropBannerStyle.dialogTitle}
							textStyle={'Semantics/Display/Small'}
							color={'core.candy.800'}
						>
							{strings.DROPS.EXIT_INTENT.TITLE}
						</Text>
						<Text
							as='p'
							data-testid='qaid-drops-banner-exit-intent-dialog-content-subheading'
							className={dropBannerStyle.dialogSubHeading}
							textStyle={'Semantics/Para/Regular'}
							color={'semantic.text.grey.2'}
						>
							{strings.DROPS.EXIT_INTENT.DESCRIPTION}
						</Text>
					</div>
					<div
						data-testid='qaid-drops-banner-exit-intent-dialog-content-rive-container'
						className={dropBannerStyle.dialogRiveContainer}
					>
						<Conditional if={!isLoading && !isError}>
							<RiveComponent />
						</Conditional>
					</div>
				</div>

				<div
					data-testid='qaid-drops-banner-exit-intent-dialog-content-curved-bottom-section'
					className={dropBannerStyle.dialogCurvedBottomSection}
				>
					<div
						data-testid='qaid-drops-banner-exit-intent-dialog-content-curved-svg-container'
						className={dropBannerStyle.dialogCurvedSvgContainer}
					>
						<CurvedSeparator />
					</div>
				</div>
			</div>
			<div
				data-testid='qaid-drops-banner-exit-intent-dialog-content-flex-container'
				className={dropBannerStyle.dialogFlexContainer}
			>
				<div
					data-testid='qaid-drops-banner-exit-intent-dialog-content-steps-title'
					className={dropBannerStyle.dialogStepsTitle}
				>
					<Text
						as='h3'
						className={dropBannerStyle.dialogStepsTitle}
						textStyle={'Semantics/Tags/Booster'}
						color={'core.candy.800'}
					>
						{translations.TITLE}
					</Text>
					<Steps showHighlightedTextLine={true} />
				</div>
				<div
					data-testid='qaid-drops-banner-exit-intent-dialog-content-qr-code-container'
					className={dropBannerStyle.dialogQrCodeContainer}
				>
					<Text
						data-testid='qaid-drops-banner-exit-intent-dialog-content-qr-code-text'
						as='span'
						textStyle={'Semantics/UI Label/Small (Heavy)'}
						color={'semantic.text.grey.2'}
					>
						{translations.QR_SCAN_TEXT}
					</Text>
					<div
						data-testid='qaid-drops-banner-exit-intent-dialog-content-qr-code'
						className={dropBannerStyle.dialogQrCode}
					>
						<Image
							data-testid='qaid-drops-banner-exit-intent-dialog-content-qr-code-image'
							url={DROPS_EXIT_INTENT_QR_CODE_URL}
							alt='QR Code'
							width={90}
							height={90}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ExitIntentDialogContent;
