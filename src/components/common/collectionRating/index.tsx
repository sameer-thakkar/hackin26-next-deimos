import { Text } from '@headout/eevee';
import { getLanguage } from '@headout/espeon/constants/localisation';
import { getLocalizedCount } from '@headout/espeon/utils/number';

import { ratingsOhStylesRecipe } from 'Components/common/collectionRating/styles';
import type { TCollectionRatingProps } from 'Components/common/collectionRating/types';

import { StarSvg } from 'Assets/svg/feedPage';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

const CollectionRating = ({
	showCollectionRating,
	ratingsInfo,
	lang = 'en',
}: TCollectionRatingProps) => {
	const intl = useIntlAdapter();
	if (!showCollectionRating || !ratingsInfo) return null;

	const { averageRating, ratingsCount } = ratingsInfo;
	const ratingsOHStyles = ratingsOhStylesRecipe({
		showCollectionRating,
	});

	return (
		<div className={ratingsOHStyles.root}>
			<div className={ratingsOHStyles.collectionRatings}>
				<StarSvg width={16} height={16} role='img' aria-hidden='true' />
				<Text
					as='span'
					className={ratingsOHStyles.averageRating}
					aria-hidden='true'
				>
					{averageRating.toPrecision(2)}
				</Text>
				<Text
					as='span'
					className={ratingsOHStyles.ratingsCount}
					aria-hidden='true'
				>
					({getLocalizedCount(ratingsCount, getLanguage(lang))})
				</Text>
				<Text as='span' className={'sr-only'} aria-hidden='true'>
					Rated {averageRating.toPrecision(2)} out of 5.0 from{' '}
					{ratingsCount} {intl.t('RATINGS.plural')}.
				</Text>
			</div>
		</div>
	);
};

export default CollectionRating;
