import React, { useState } from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import { toBase64 } from 'Components/common/image/util';
import { NewLH2 } from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getDownloadAppAssets } from 'Utils/downloadAppAssets';
import { checkIfWhitelabelledHost } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode, getHost } from 'Utils/stateUtils';

import { DOWNLOAD_APP_SECTION_BACKGROUND_IMAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { downloadAppSectionLoader } from './components/loader';
import { downloadAppSectionStyles } from './styles';

const DownloadAppSection = () => {
	const [backgroundLoaded, setBackgroundLoaded] = useState(false);
	const host = useSelector(state => getHost(state));
	const isExperimentWhitelabelledHost = checkIfWhitelabelledHost(host);

	const handleBackgroundLoad = () => {
		setBackgroundLoaded(_ => true);
	};

	const languageCode = useSelector(state =>
		getCurrentLanguageCode(state),
	)?.toLowerCase();

	const {
		PLAY_STORE_IMAGE_URL,
		APP_STORE_IMAGE_URL,
		PLAY_STORE_LINK,
		APP_STORE_LINK,
	} = getDownloadAppAssets(languageCode);

	const isMobile = !PlatformUtils.isDesktop();

	const styles = downloadAppSectionStyles({ isMobile });

	const dimensions = isMobile
		? { width: 327, height: 327 }
		: { width: 1200, height: 314 };

	if (isExperimentWhitelabelledHost) return null;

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
							{strings.DOWNLOAD_APPS.TITLE}
						</NewLH2>
						<LSpan className={styles.sectionSubtitle}>
							{strings.DOWNLOAD_APPS.SUB_HEADING}
						</LSpan>
					</div>
					<Conditional if={isMobile}>
						<div className={styles.downloadLinks}>
							<a
								rel='noopener noreferrer'
								target='_blank'
								href={APP_STORE_LINK}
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
