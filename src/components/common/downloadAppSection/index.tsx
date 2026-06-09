import React, { useCallback, useState } from 'react';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import { toBase64 } from 'Components/common/image/util';
import { NewLH2 } from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getDownloadAppAssets } from 'Utils/downloadAppAssets';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	STORE_TYPE,
} from 'Constants/analytics';
import { DOWNLOAD_APP_SECTION_BACKGROUND_IMAGE } from 'Constants/constants';

import { downloadAppSectionLoader } from './components/loader';
import { downloadAppSectionStyles } from './styles';

type TPagePadding = '16px' | '24px';

type DownloadAppSectionProps = {
	mwebPagePadding?: TPagePadding;
};

const DownloadAppSection = ({
	mwebPagePadding = '16px',
}: DownloadAppSectionProps) => {
	const intl = useIntlAdapter();
	const [backgroundLoaded, setBackgroundLoaded] = useState(false);

	const handleBackgroundLoad = () => {
		setBackgroundLoaded(_ => true);
	};

	const languageCode = useAppSelector(state =>
		getCurrentLanguageCode(state),
	)?.toLowerCase();

	const {
		PLAY_STORE_IMAGE_URL,
		APP_STORE_IMAGE_URL,
		PLAY_STORE_LINK,
		APP_STORE_LINK,
	} = getDownloadAppAssets(languageCode);

	const isMobile = !PlatformUtils.isDesktop();

	const styles = downloadAppSectionStyles({ isMobile, mwebPagePadding });

	const dimensions = isMobile
		? { width: 327, height: 327 }
		: { width: 1200, height: 314 };

	const trackAppStoreLinkClicked = useCallback((storeType: string) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.APP_STORE_LINK_CLICKED,
			[ANALYTICS_PROPERTIES.STORE_TYPE]: storeType,
		});
	}, []);

	return (
		<div
			className={styles.container}
			data-qa-marker={'download-app-section'}
		>
			<Image
				src={
					DOWNLOAD_APP_SECTION_BACKGROUND_IMAGE[
						isMobile ? 'mobile' : 'desktop'
					]
				}
				alt='Download app section background'
				width={dimensions.width}
				height={dimensions.height}
				className={styles.background}
				placeholder={`data:image/svg+xml;base64,${toBase64(
					isMobile
						? downloadAppSectionLoader.mobile
						: downloadAppSectionLoader.desktop,
				)}`}
				enhance
				onLoad={handleBackgroundLoad}
				density={2.1}
			/>
			<Conditional if={backgroundLoaded}>
				<div className={styles.appDetails}>
					<div className={styles.appDetailsContent}>
						<NewLH2 className={styles.sectionTitle}>
							{intl.t('DOWNLOAD_APPS.TITLE')}
						</NewLH2>
						<LSpan className={styles.sectionSubtitle}>
							{intl.t('DOWNLOAD_APPS.SUB_HEADING')}
						</LSpan>
					</div>
					<Conditional if={isMobile}>
						<div className={styles.downloadLinks}>
							<a
								rel='noopener noreferrer'
								target='_blank'
								href={APP_STORE_LINK}
								onClick={() =>
									trackAppStoreLinkClicked(STORE_TYPE.APPLE)
								}
							>
								<Image
									alt='Download iPhone app'
									src={APP_STORE_IMAGE_URL}
									height={34}
									width={102}
									density={2.1}
								/>
							</a>
							<a
								rel='noopener noreferrer'
								target='_blank'
								href={PLAY_STORE_LINK}
								className='playstore-link'
								onClick={() =>
									trackAppStoreLinkClicked(STORE_TYPE.GOOGLE)
								}
							>
								<Image
									alt='Download Android app'
									src={PLAY_STORE_IMAGE_URL}
									height={34}
									width={116}
									density={2.1}
								/>
							</a>
						</div>
					</Conditional>
				</div>
			</Conditional>
		</div>
	);
};

export default DownloadAppSection;
