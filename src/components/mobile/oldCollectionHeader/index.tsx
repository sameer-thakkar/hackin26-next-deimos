import { Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import CollectionRating from 'Components/common/collectionRating';
import Conditional from 'Components/common/conditional';
import OperatingHourTag from 'Components/common/operatingHourTag';
import ReadMoreBox from 'Components/common/readMoreBox';

import { oldCollectionHeaderRecipe } from './styles';
import type { TOldCollectionHeaderProps } from './types';

const OldCollectionHeader = ({
	collectionDisplayName,
	subtext,
	ratingsInfo,
	operatingSchedules,
	recommendedDuration,
	poiName,
	lang,
	stylesOverride,
}: TOldCollectionHeaderProps) => {
	const showCollectionRating = Boolean(
		ratingsInfo?.averageRating && ratingsInfo.averageRating > 0,
	);
	const styles = oldCollectionHeaderRecipe();

	return (
		<div
			data-qa-marker='qaid-old-collection-header'
			className={cx(styles.root, css(stylesOverride?.root ?? {}))}
		>
			{showCollectionRating && (
				<CollectionRating
					showCollectionRating={showCollectionRating}
					ratingsInfo={ratingsInfo}
					lang={lang}
				/>
			)}

			<Text
				as='h1'
				color='core.grey.800'
				textStyle='Semantics/Display/XS'
			>
				{collectionDisplayName}
			</Text>

			<Conditional if={subtext}>
				<ReadMoreBox height={68} readMoreHeight={48}>
					<Text
						as='h2'
						color='core.grey.700'
						textStyle='Semantics/Para/Regular'
					>
						{subtext}
					</Text>
				</ReadMoreBox>
			</Conditional>

			<Conditional if={operatingSchedules?.length || recommendedDuration}>
				<div className={styles.operatingHourTagWrapper}>
					<OperatingHourTag
						operatingSchedules={operatingSchedules || []}
						recommendedDuration={recommendedDuration || ''}
						poiName={poiName || ''}
						lang={lang}
					/>
				</div>
			</Conditional>
		</div>
	);
};

export default OldCollectionHeader;
