'use client';
import React from 'react';
import { useAtomValue } from 'jotai';

import Image from 'Components/common/image';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { getDownloadAppAssets } from 'Utils/downloadAppAssets';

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
	const { container, phoneWrapper, appDetails } = downloadAppSectionRecipe({
		isMid,
	});

	const {
		PLAY_STORE_IMAGE_URL,
		APP_STORE_IMAGE_URL,
		PLAY_STORE_LINK,
		APP_STORE_LINK,
		IPHONE_MOCKUP_IMAGE_URL,
	} = getDownloadAppAssets(languageCode);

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
						href={APP_STORE_LINK}
						onMouseDown={e => {
							e.stopPropagation();
						}}
					>
						<Image
							alt='Download iPhone app'
							src={APP_STORE_IMAGE_URL}
							height={40}
							width={120}
						/>
					</a>
					<a
						rel='noopener noreferrer'
						target='_blank'
						href={PLAY_STORE_LINK}
						className={playStore}
						onMouseDown={e => {
							e.stopPropagation();
						}}
					>
						<Image
							alt='Download Android app'
							src={PLAY_STORE_IMAGE_URL}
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
						src={IPHONE_MOCKUP_IMAGE_URL}
						height={400}
						width={640}
					/>
				</div>
			</div>
		</div>
	);
};

export default DownloadAppSection;
