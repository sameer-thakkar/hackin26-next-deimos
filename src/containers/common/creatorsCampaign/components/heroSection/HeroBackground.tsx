import {
	BG_NO_SLOTS_DESKTOP_URL,
	BG_NO_SLOTS_MOBILE_URL,
	BG_SLOTS_DESKTOP_URL,
	BG_SLOTS_MOBILE_URL,
} from 'Containers/common/creatorsCampaign/constants';

import Image from 'Components/common/image';

import PlatformUtils from 'Utils/platformUtils';

import { styles } from './styles';
import type { THeroBackgroundProps } from './types';

export const HeroBackground = ({ isSlotAvailable }: THeroBackgroundProps) => {
	const isDesktop = PlatformUtils.isDesktop();

	if (isDesktop) {
		const src = isSlotAvailable
			? BG_SLOTS_DESKTOP_URL
			: BG_NO_SLOTS_DESKTOP_URL;

		return (
			<Image
				src={src}
				width={1440}
				height={643}
				alt=''
				priority
				className={styles.desktopHeroBgImage}
			/>
		);
	}

	if (!isSlotAvailable) {
		return (
			<Image
				src={BG_NO_SLOTS_MOBILE_URL}
				width={375}
				height={508}
				alt=''
				priority
				className={styles.mobileBgImage}
			/>
		);
	}

	return (
		<Image
			src={BG_SLOTS_MOBILE_URL}
			width={375}
			height={441}
			alt=''
			priority
			className={styles.mobileBgImage}
		/>
	);
};
