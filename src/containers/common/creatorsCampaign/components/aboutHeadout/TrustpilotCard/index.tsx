import dynamic from 'next/dynamic';

import { Box, Text } from '@headout/eevee';

import { ABOUT_TRUSTPILOT_URL } from 'Containers/common/creatorsCampaign/constants';

import Image from 'Components/common/image';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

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

export const TrustpilotCard = () => {
	const intl = useIntlAdapter();

	return (
		<Box className={styles.card}>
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
						{intl.t(
							'CREATORS_CAMPAIGN.ABOUT_HEADOUT.TRUSTPILOT_DESCRIPTION',
						)}
					</Text>
				</Box>
			</Box>
		</Box>
	);
};
