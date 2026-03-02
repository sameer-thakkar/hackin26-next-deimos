import { Box, Text } from '@headout/eevee';

import { strings } from 'Constants/strings';

import { POPULAR_DESTINATIONS } from './constants';
import { DestinationCard } from './DestinationCard';
import { styles } from './styles';

export const PopularDestinations = ({
	campaignId,
}: {
	campaignId?: string;
}) => (
	<Box className={styles.container}>
		<Text className={styles.title}>
			{strings.CREATORS_CAMPAIGN.POPULAR_DESTINATIONS.TITLE}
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
