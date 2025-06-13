import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';

import { Button } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';
import { cx } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';
import { getDownloadAppAssets } from 'Utils/downloadAppAssets';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import {
	DROPS_EXIT_INTENT_QR_CODE_IMAGES,
	DROPS_QR_CODE_IMAGES,
} from '../../constants';
import { type TDownloadAppNudgeProps } from '../../types';

import {
	exitIntentQRContainer,
	nudgeButton,
	qrCodeContainer,
	qrCodeImage,
	qrCodeImageContainer,
	qrCodeLinks,
	qrCodeLinksContainer,
} from './styles';

export const DownloadAppNudge = ({
	isExitIntent,
	cityCode,
}: TDownloadAppNudgeProps) => {
	const { language } = useSelector(state => ({
		language: getCurrentLanguageCode(state),
	}));

	const {
		PLAY_STORE_LINK,
		APP_STORE_LINK,
		PLAY_STORE_IMAGE_URL_LIGHT,
		APP_STORE_IMAGE_URL_LIGHT,
	} = getDownloadAppAssets(language);

	const qrCodeImageUrl = useMemo(() => {
		if (isExitIntent) {
			return DROPS_EXIT_INTENT_QR_CODE_IMAGES[
				cityCode as keyof typeof DROPS_EXIT_INTENT_QR_CODE_IMAGES
			];
		}
		return DROPS_QR_CODE_IMAGES[
			cityCode as keyof typeof DROPS_QR_CODE_IMAGES
		];
	}, [cityCode, isExitIntent]);

	const handleStoreClick = (storeType: 'Play Store' | 'App Store') => {
		trackEvent({
			eventName: 'Store Download CTA clicked',
			'Store Type': storeType,
			'City Code': cityCode,
			'Is Exit Intent': isExitIntent ? 'true' : 'false',
		});
	};

	return (
		<div
			className={cx(
				qrCodeContainer,
				isExitIntent && exitIntentQRContainer,
			)}
		>
			<div className={qrCodeLinksContainer}>
				<div className={qrCodeLinks}>
					<Link
						rel='noopener noreferrer'
						target='_blank'
						href={PLAY_STORE_LINK}
						onClick={e => {
							e.stopPropagation();
							handleStoreClick('Play Store');
						}}
					>
						<Image
							url={PLAY_STORE_IMAGE_URL_LIGHT}
							alt='Play Store Button'
							width={isExitIntent ? 88 : 106}
							height={isExitIntent ? 30 : 36}
							quality={100}
							density={2}
							fetchPriority='high'
						/>
					</Link>
					<Link
						rel='noopener noreferrer'
						target='_blank'
						href={APP_STORE_LINK}
						onClick={e => {
							e.stopPropagation();
							handleStoreClick('App Store');
						}}
					>
						<Image
							url={APP_STORE_IMAGE_URL_LIGHT}
							alt='App Store Button'
							width={isExitIntent ? 88 : 106}
							height={isExitIntent ? 30 : 36}
							quality={100}
							density={2}
							fetchPriority='high'
						/>
					</Link>
				</div>
			</div>
			<div className={qrCodeImage}>
				<div className={qrCodeImageContainer}>
					<Image
						url={qrCodeImageUrl}
						alt='App QR Code'
						width={148}
						height={170}
						quality={100}
						density={2}
						fetchPriority='high'
					/>
					<Button
						as={'button'}
						className={nudgeButton}
						btnType='black'
						variant={'primary'}
						size='small'
						primaryText={strings.DROPS.NUDGE_CTA}
					/>
				</div>
			</div>
		</div>
	);
};

export default DownloadAppNudge;
