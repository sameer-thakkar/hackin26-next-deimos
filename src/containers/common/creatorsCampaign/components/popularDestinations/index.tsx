import { Box, Text } from '@headout/eevee';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { POPULAR_DESTINATIONS } from './constants';
import { DestinationCard } from './DestinationCard';
import { styles } from './styles';

export const PopularDestinations = ({
	campaignId,
}: {
	campaignId?: string;
}) => {
	const intl = useIntlAdapter();

	return (
		<Box className={styles.container}>
			<Text className={styles.title}>
				{intl.t('CREATORS_CAMPAIGN.POPULAR_DESTINATIONS.TITLE')}
			</Text>
			<Box className={styles.grid}>
				{POPULAR_DESTINATIONS.map((destination, index) => (
					<DestinationCard
						key={destination.href}
						{...destination}
						renderImageInServer={index < 4}
						campaignId={campaignId}
					/>
				))}
			</Box>
		</Box>
	);
};
