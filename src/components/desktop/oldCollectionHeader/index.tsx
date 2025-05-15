import { Text } from '@headout/eevee';

import CollectionRating from 'Components/common/collectionRating';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import OperatingHourTag from 'Components/common/operatingHourTag';
import RenderOneOf from 'Components/common/renderOneOf';
import Video from 'Components/common/video';

import { truncateWithEllipsis } from 'Utils/gen';

import { oldCollectionHeaderRecipe } from './styles';
import type { TOldCollectionHeaderProps } from './types';

const OldCollectionHeader = ({
	collectionDisplayName,
	subtext,
	heroImageUrl,
	videos,
	ratingsInfo,
	operatingSchedules,
	recommendedDuration,
	poiName,
	lang,
}: TOldCollectionHeaderProps) => {
	const showCollectionRating = Boolean(
		ratingsInfo?.averageRating && ratingsInfo.averageRating > 0,
	);

	const styles = oldCollectionHeaderRecipe({});

	return (
		<div
			data-qa-marker='qaid-old-collection-header'
			className={styles.root}
		>
			<div className={styles.content}>
				<CollectionRating
					showCollectionRating={showCollectionRating}
					ratingsInfo={ratingsInfo}
					lang={lang}
				/>

				<Text
					as='h1'
					textStyle={'Semantics/Display/Small'}
					color={'core.grey.800'}
				>
					{collectionDisplayName}
				</Text>

				<Conditional if={subtext}>
					<Text as='span' className={styles.collectionDescription}>
						{truncateWithEllipsis({
							text: subtext,
							limit: 500,
						})}
					</Text>

					<Conditional
						if={operatingSchedules?.length || recommendedDuration}
					>
						<hr className={styles.separator} />
						<OperatingHourTag
							operatingSchedules={operatingSchedules || []}
							recommendedDuration={recommendedDuration || ''}
							poiName={poiName || ''}
							lang={lang}
						/>
					</Conditional>
				</Conditional>
			</div>

			<div className={styles.media}>
				<RenderOneOf
					positionalConditions={[
						Boolean(videos?.length),
						Boolean(!videos?.length),
					]}
				>
					<Video
						url={videos?.[0]?.url}
						fallbackImage={{
							url: heroImageUrl,
							altText: collectionDisplayName,
						}}
						width={588}
						height={300}
						isBanner={true}
						eventTracking={true}
						responsive={true}
						aria={{
							label: collectionDisplayName,
						}}
						imageDensity={2.1}
					/>
					<Image
						alt={collectionDisplayName}
						src={heroImageUrl}
						layout={'responsive'}
						width={588}
						height={300}
						density={2.1}
						priority
					/>
				</RenderOneOf>
			</div>
		</div>
	);
};

export default OldCollectionHeader;
