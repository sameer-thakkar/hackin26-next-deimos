import { Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';

import type { THighlightObj } from 'Containers/common/lfcHighlightsSection/types';

import { highlightCardRecipe } from './styles';

const MEDIA_WIDTH = 219;
const MEDIA_HEIGHT = 320;

const HighlightCard = ({
	index,
	highlight,
}: {
	index: number;
	highlight: THighlightObj;
}) => {
	const styles = highlightCardRecipe();
	const { name, imageUrl } = highlight;

	return (
		<div
			className={styles.container}
			data-qa-marker={`qaid-collection-overview-highlight-card-${
				index + 1
			}`}
		>
			<Text as='h2' className={styles.title}>
				{name}
			</Text>
			<Image
				priority={index < 4}
				url={imageUrl}
				alt={name}
				width={MEDIA_WIDTH}
				height={MEDIA_HEIGHT}
				density={2.1}
			/>
		</div>
	);
};

export default HighlightCard;
