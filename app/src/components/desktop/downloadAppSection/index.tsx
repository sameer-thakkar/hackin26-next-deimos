'use client';
import React from 'react';
import { useAtomValue } from 'jotai';

import Image from 'Components/common/image';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { dictionaryAtom } from 'State/atoms/dictionary';

import {
	getAppVendorIcons,
	IPHONE_MOCKUP_IMAGE_URLS,
} from 'Constants/constants';

import {
	downloadAppSectionRecipe,
	downloadLinks,
	playStore,
	sectionSubtitle,
	sectionTitle,
} from './styles';

type Props = {
	isMid?: boolean;
	languageCode?: string;
};

const DownloadAppSection = ({ isMid, languageCode = 'en' }: Props) => {
	const dictionary = useAtomValue(dictionaryAtom);
	const langSlug = languageCode !== 'en' ? '/' + languageCode : '';
	const { PLAY_STORE, APP_STORE } = getAppVendorIcons(languageCode);

	const { container, phoneWrapper, appDetails } = downloadAppSectionRecipe({
		isMid,
	});
	return (
		<div className={container}>
			<div className={appDetails}>
				<LH2 className={sectionTitle}>
					{dictionary.DOWNLOAD_APPS.TITLE}
				</LH2>
				<LSpan className={sectionSubtitle}>
					{dictionary.DOWNLOAD_APPS.SUB_HEADING}
				</LSpan>
				<div className={downloadLinks}>
					<a
						rel='noopener noreferrer'
						target='_blank'
						href={`https://apps.apple.com${langSlug}/app/headout-travel-experiences/id899327000?ls=1&mt=8`}
						onMouseDown={e => {
							e.stopPropagation();
						}}
					>
						<Image
							alt='Download iPhone app'
							src={APP_STORE}
							height={40}
							width={120}
						/>
					</a>
					<a
						rel='noopener noreferrer'
						target='_blank'
						href={`https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=${languageCode}`}
						className={playStore}
						onMouseDown={e => {
							e.stopPropagation();
						}}
					>
						<Image
							alt='Download Android app'
							src={PLAY_STORE}
							width={136}
							height={40}
						/>
					</a>
				</div>
			</div>
			<div className={phoneWrapper}>
				<div>
					<Image
						alt='iphone'
						className='image'
						src={IPHONE_MOCKUP_IMAGE_URLS[languageCode]}
						height={400}
						width={640}
					/>
				</div>
			</div>
		</div>
	);
};

export default DownloadAppSection;
