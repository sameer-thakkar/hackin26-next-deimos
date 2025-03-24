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
			className={cx(
				dropBannerStyle.dialogPopupContainer,
				isVisible
					? dropBannerStyle.dialogPopupVisible
					: dropBannerStyle.dialogPopupHidden,
			)}
			role='document'
		>
			<button
				className={dropBannerStyle.dialogCloseButton}
				onClick={handleClose}
				aria-label='Close popup'
			>
				<CloseIcon width={16} height={16} strokeWidth={2} />
			</button>

			<div className={dropBannerStyle.dialogGradientTopSection}>
				<div className={dropBannerStyle.dialogFlexDisplay}>
					<div className={dropBannerStyle.dialogPopupContent}>
						<DiscountTag isMobile={false} variant='dialog' />
						<Text
							as='h1'
							className={dropBannerStyle.dialogTitle}
							textStyle={'Semantics/Display/Small'}
							color={'core.candy.800'}
						>
							{strings.DROPS.EXIT_INTENT.TITLE}
						</Text>
						<Text
							as='p'
							className={dropBannerStyle.dialogSubHeading}
							textStyle={'Semantics/Para/Regular'}
							color={'semantic.text.grey.2'}
						>
							{strings.DROPS.EXIT_INTENT.DESCRIPTION}
						</Text>
					</div>
					<div className={dropBannerStyle.dialogRiveContainer}>
						<Conditional if={!isLoading && !isError}>
							<RiveComponent />
						</Conditional>
					</div>
				</div>

				<div className={dropBannerStyle.dialogCurvedBottomSection}>
					<div className={dropBannerStyle.dialogCurvedSvgContainer}>
						<CurvedSeparator />
					</div>
				</div>
			</div>
			<div className={dropBannerStyle.dialogFlexContainer}>
				<div>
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
				<div className={dropBannerStyle.dialogQrCodeContainer}>
					<Text
						as='span'
						textStyle={'Semantics/UI Label/Small (Heavy)'}
						color={'semantic.text.grey.2'}
					>
						{translations.QR_SCAN_TEXT}
					</Text>
					<div className={dropBannerStyle.dialogQrCode}>
						<Image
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
