import { useCallback, useEffect, useRef } from 'react';

import { StarRating } from '@headout/espeon/components/StarRating';
import { getLanguage } from '@headout/espeon/constants/localisation';

import Conditional from 'Components/common/conditional';
import type { TProductDescriptor } from 'Components/common/descriptors/interface';
import ShortDescriptors from 'Components/common/descriptors/shortDescriptors';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import PlatformUtils from 'Utils/platformUtils';
import { getSuffixNameFromTag } from 'Utils/productUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { CategoryRatingText, ProductName, ProductRating } from './style';

type Props = {
	productName: string;
	primarySubCategory?: Record<string, any>;
	reviewsDetails: {
		ratingsCount: number;
		averageRating: number;
		showRatings?: boolean;
	};
	allTags: any;
	descriptors?: TProductDescriptor[];
	trackWidgetClick: () => void;
	lang?: string;
	onShowMoreClick?: () => void;
};

const ProductBannerContent = ({
	productName,
	primarySubCategory,
	reviewsDetails,
	allTags,
	descriptors,
	trackWidgetClick,
	lang,
	onShowMoreClick,
}: Props) => {
	const intl = useIntlAdapter();
	const { ratingsCount, averageRating, showRatings } = reviewsDetails;
	const suffixProductName = getSuffixNameFromTag({
		allTags,
		currentLang: lang,
	});
	const productRatingRef = useRef<HTMLButtonElement | null>(null);

	const onRatingClick = useCallback(() => {
		trackWidgetClick();
		onShowMoreClick?.();
	}, [trackWidgetClick, onShowMoreClick]);

	useEffect(() => {
		const ratingSection = document.querySelector('#reviews-section');
		if (!ratingSection && productRatingRef.current) {
			productRatingRef.current.disabled = true;
			productRatingRef.current.ariaDisabled = 'true';
		}
	}, []);

	const isSafari = PlatformUtils.isSafari(
		typeof window !== 'undefined' ? window?.navigator?.userAgent : '',
	);
	const isMobile = !PlatformUtils.isDesktop();
	const isSafariMobile = isSafari && isMobile;

	return (
		<>
			<CategoryRatingText>
				<Conditional if={!!primarySubCategory?.displayName}>
					<LSpan className='product-category'>
						{primarySubCategory?.displayName}
					</LSpan>
				</Conditional>

				<ProductRating
					$isSafariMobile={isSafariMobile}
					ref={productRatingRef}
					aria-label='Read product ratings'
				>
					<StarRating
						rating={averageRating}
						ratingCount={ratingsCount}
						size='regular'
						multipleStars={false}
						lang={getLanguage(lang)}
						onRatingCountClick={onRatingClick}
						showNewLabel={!showRatings}
						ratingLabelText={intl.t('CMN_NEW')}
					/>
				</ProductRating>
			</CategoryRatingText>

			<ProductName
				data-qa-marker='qaid-product-name'
				$hasRedesignedDescriptors={!!descriptors}
			>
				{`${productName}${suffixProductName}`}
			</ProductName>

			<Conditional if={descriptors}>
				<ShortDescriptors descriptors={descriptors!} />
			</Conditional>
		</>
	);
};

export default ProductBannerContent;
