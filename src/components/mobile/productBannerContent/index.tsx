import { useCallback, useEffect, useRef } from 'react';

import Conditional from 'Components/common/conditional';
import ShortDescriptors from 'Components/common/descriptors/shortDescriptors';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { StarFullSvg } from 'Assets/svg/star';

import { truncateNumber } from 'Utils/gen';
import { getCategoryIconUrl } from 'Utils/imageUtils';
import { getSuffixNameFromTag } from 'Utils/productUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import {
	CategoryRatingText,
	PrimarySubCategoryIcon,
	ProductName,
	ProductRating,
} from './style';

type Props = {
	productName: string;
	primarySubCategory?: Record<string, any>;
	reviewsDetails: {
		ratingsCount: number;
		averageRating: number;
		showRatings?: boolean;
	};
	allTags: any;
	descriptors?: {
		code: string;
		name: string;
	}[];
	trackWidgetClick: () => void;
};

const ProductBannerContent = ({
	productName,
	primarySubCategory,
	reviewsDetails,
	allTags,
	descriptors,
	trackWidgetClick,
}: Props) => {
	const { ratingsCount, averageRating, showRatings } = reviewsDetails;
	const suffixProductName = getSuffixNameFromTag(allTags);
	const productRatingRef = useRef<HTMLButtonElement | null>(null);

	const onRatingClick = useCallback(() => {
		trackWidgetClick();

		const ratingSection = document.querySelector('#reviews-section');

		if (ratingSection) {
			const elementPosition = ratingSection.getBoundingClientRect().top;
			const offsetPosition = elementPosition + window.scrollY - 90;

			window.scrollTo({
				top: offsetPosition,
				behavior: 'smooth',
			});
		}
	}, [trackWidgetClick]);

	useEffect(() => {
		const ratingSection = document.querySelector('#reviews-section');
		if (!ratingSection && productRatingRef.current) {
			productRatingRef.current.disabled = true;
			productRatingRef.current.ariaDisabled = 'true';
		}
	}, []);

	const categoryIconUrl =
		!!primarySubCategory &&
		getCategoryIconUrl({
			entityId: primarySubCategory.id,
			isCategory: false,
		});

	return (
		<>
			<CategoryRatingText>
				<Conditional if={!!primarySubCategory?.displayName}>
					<LSpan className='product-category'>
						<PrimarySubCategoryIcon
							className='product-category-icon'
							$svgUrl={categoryIconUrl}
							role='img'
							aria-hidden='true'
						/>

						{primarySubCategory?.displayName}
					</LSpan>
				</Conditional>

				<ProductRating
					ref={productRatingRef}
					onClick={onRatingClick}
					aria-label='Read product ratings'
				>
					<div>
						<Conditional if={showRatings}>
							<StarFullSvg
								width={14}
								height={14}
								color={colors.CANDY_PINK}
							/>
						</Conditional>

						<span
							className={`product-rating-value ${
								showRatings ? 'rating' : 'new'
							}`}
						>
							{showRatings
								? averageRating.toFixed(1)
								: strings.CMN_NEW}
						</span>
					</div>

					<Conditional if={showRatings}>
						<div className='product-rating-text'>
							{'('}
							<LSpan>{truncateNumber(ratingsCount)}</LSpan>
							{')'}
						</div>
					</Conditional>
				</ProductRating>
			</CategoryRatingText>

			<ProductName $hasRedesignedDescriptors={!!descriptors}>
				{`${productName}${suffixProductName}`}
			</ProductName>

			<Conditional if={descriptors}>
				<ShortDescriptors descriptors={descriptors!} />
			</Conditional>
		</>
	);
};

export default ProductBannerContent;
