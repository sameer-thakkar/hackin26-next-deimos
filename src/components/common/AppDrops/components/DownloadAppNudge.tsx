import React from 'react';

import { Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';

import { Steps } from 'Components/common/AppDrops/components/Steps';
import { DROPS_BANNER_QR_CODE_URL } from 'Components/common/AppDrops/constants';
import dropBannerStyle from 'Components/common/AppDrops/styles';

import { strings } from 'Constants/strings';

export const DownloadAppNudge = () => {
	const translations = strings.DROPS.DOWNLOAD_APP_NUDGE;

	return (
		<div
			data-testid='qaid-drops-banner-download-app-nudge'
			className={dropBannerStyle.container}
		>
			<div className={dropBannerStyle.leftSectionAppNudge}>
				<Text
					data-testid='qaid-drops-banner-download-app-nudge-title'
					as='h3'
					className={dropBannerStyle.titleAppNudge}
					textStyle={'Semantics/Tags/Booster'}
					color={'core.candy.800'}
				>
					{translations.TITLE}
				</Text>
				<Steps />
			</div>
			<div className={dropBannerStyle.divider} />
			<div className={dropBannerStyle.qrCodeContainer}>
				<Text
					data-testid='qaid-drops-banner-download-app-nudge-text'
					as='span'
					textStyle={'Semantics/UI Label/Small (Heavy)'}
					color={'semantic.text.grey.2'}
				>
					{translations.QR_SCAN_TEXT}
				</Text>
				<div
					data-testid='qaid-drops-banner-download-app-nudge-qr-code'
					className={dropBannerStyle.qrCode}
				>
					<Image
						url={DROPS_BANNER_QR_CODE_URL}
						alt='QR Code'
						width={90}
						height={90}
					/>
				</div>
			</div>
		</div>
	);
};

export default DownloadAppNudge;
