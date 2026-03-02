import dynamic from 'next/dynamic';

import { Box, Text } from '@headout/eevee';

import { AboutTrustPilot } from 'Assets/svg/creatorsCampaign/mobile/AboutTrustpilot';

import { strings } from 'Constants/strings';

import { styles } from './styles';

const TrustpilotWidget = dynamic(
	() =>
		import(
			/* webpackChunkName: "TrustpilotWidget" */ 'Containers/common/TrustpilotWidget'
		),
	{
		ssr: false,
	},
);

export const TrustpilotCard = () => (
	<Box className={styles.card}>
		<AboutTrustPilot />
		<Box className={styles.cardContent}>
			<Box className={styles.trustpilotBadge}>
				<TrustpilotWidget
					height='94px'
					isDesktop={false}
					subText=''
					theme='dark'
				/>
			</Box>
			<Box className={styles.trustpilotDescriptionWrapper}>
				<Text className={styles.cardContentDescription}>
					{
						strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT
							.TRUSTPILOT_DESCRIPTION
					}
				</Text>
			</Box>
		</Box>
	</Box>
);
