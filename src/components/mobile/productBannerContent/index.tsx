import { useCallback, useEffect, useMemo, useRef } from 'react';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { StarFullSvg } from 'Assets/svg/star';

import { truncateNumber } from 'Utils/gen';
import { getRatingColor, getSuffixNameFromTag } from 'Utils/productUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { CategoryRatingText, ProductName, ProductRating } from './style';

type Props = {
	productName: string;
	primarySubCategory: string | null;
	reviewsDetails: {
		ratingsCount: number;
		averageRating: number;
	};
	allTags: any;
	trackWidgetClick: () => void;
};

const ProductBannerContent = ({
	productName,
	primarySubCategory,
	reviewsDetails,
	allTags,
	trackWidgetClick,
}: Props) => {
	const { ratingsCount, averageRating } = reviewsDetails;
	const suffixProductName = getSuffixNameFromTag(allTags);
	const productRatingRef = useRef<HTMLButtonElement | null>(null);

	const ratingColor = () => getRatingColor(colors, averageRating);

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
					$ratingColor={ratingColor()}
					onClick={onRatingClick}
					aria-label='Read product ratings'
				>
					<Conditional if={!!averageRating}>
						<StarFullSvg
							width={16}
							height={16}
							color={ratingColor()}
						/>
					</Conditional>

					<span className='product-rating-value'>
						{averageRating
							? averageRating.toFixed(1)
							: strings.CMN_NEW}
					</span>

					<Conditional if={!!averageRating}>
						<LSpan className='product-rating-text'>
							{`(${truncateNumber(ratingsCount)})`}
						</LSpan>
					</Conditional>
				</ProductRating>
			</CategoryRatingText>

			<ProductName>{`${productName}${suffixProductName}`}</ProductName>
		</>
	);
};

export default ProductBannerContent;
