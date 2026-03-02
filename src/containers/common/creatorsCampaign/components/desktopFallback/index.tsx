import { Box, Text } from '@headout/eevee';

import { DesktopFallback as DesktopFallbackImage } from 'Assets/svg/creatorsCampaign/DesktopFallback';

import { strings } from 'Constants/strings';

import { styles } from './styles';

export const DesktopFallback = () => {
	return (
		<Box className={styles.container}>
			<DesktopFallbackImage />
			<Box className={styles.content}>
				<Text textStyle='heading.large' color='semantic.text.grey.2'>
					{strings.CREATORS_CAMPAIGN.DESKTOP_FALLBACK.TITLE}
				</Text>
				<Text textStyle='para.large' color='semantic.text.grey.2'>
					{strings.CREATORS_CAMPAIGN.DESKTOP_FALLBACK.SUBTITLE}
				</Text>
			</Box>
		</Box>
	);
};
