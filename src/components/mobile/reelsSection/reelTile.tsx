import React, { useRef } from 'react';

import Image from 'Components/common/image';
import { PlayButton } from 'Components/common/video/style';

import { PlaySvg } from 'Assets/commonSvgs';

import { reelTileStyles } from './styles';

type TProps = {
	poster: {
		url: string;
		alt: string;
	};
	openReelPopup: () => void;
	creatorId: string;
};
const ReelTile = ({ poster, openReelPopup, creatorId }: TProps) => {
	const styles = reelTileStyles();

	return (
		<div onClick={openReelPopup} className={styles.tileContainer}>
			<div className='inner-border'>
				<Image
					src={poster.url}
					width={92}
					height={152}
					alt={poster.alt}
				/>
				<PlayButton>
					<PlaySvg />
				</PlayButton>
				<div className={styles.videoOverlay}>
					<p className={styles.creatorLabel}>{creatorId}</p>
				</div>
			</div>
		</div>
	);
};

export default ReelTile;
