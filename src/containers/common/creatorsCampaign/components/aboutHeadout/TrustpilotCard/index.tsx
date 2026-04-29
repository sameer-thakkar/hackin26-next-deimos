import dynamic from 'next/dynamic';

import { Box, Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import { ABOUT_TRUSTPILOT_URL } from 'Containers/common/creatorsCampaign/constants';

import Image from 'Components/common/image';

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

type TTrustpilotCardProps = {
	className?: string;
};

export const TrustpilotCard = ({ className }: TTrustpilotCardProps) => (
	<Box className={cx(styles.card, className)}>
		<Image
			src={ABOUT_TRUSTPILOT_URL}
			width={283}
			height={250}
			alt=''
			layout='fixed'
			className={styles.cardImage}
		/>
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
