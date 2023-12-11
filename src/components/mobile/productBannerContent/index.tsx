import { useCallback, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import ShortDescriptors from 'Components/common/descriptors/shortDescriptors';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { StarFullSvg } from 'Assets/svg/star';

import { truncateNumber } from 'Utils/gen';
import { getSuffixNameFromTag } from 'Utils/productUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { CategoryRatingText, ProductName, ProductRating } from './style';

type Props = {
	productName: string;
	primarySubCategory: string | null;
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

	return (
		<>
			<CategoryRatingText>
				<Conditional if={!!primarySubCategory}>
					<LSpan>{primarySubCategory}</LSpan>
				</Conditional>
				<ProductRating
					ref={productRatingRef}
					$ratingColor={colors.CANDY_1}
					onClick={onRatingClick}
					aria-label='Read product ratings'
				>
					<div>
						<Conditional if={showRatings}>
							<StarFullSvg
								width={16}
								height={16}
								color={colors.CANDY_1}
							/>
						</Conditional>

						<span className='product-rating-value'>
							{showRatings
								? averageRating.toFixed(1)
								: strings.CMN_NEW}
						</span>
					</div>

					<Conditional if={showRatings}>
						<LSpan className='product-rating-text'>
							{`(${truncateNumber(ratingsCount)})`}
						</LSpan>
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
