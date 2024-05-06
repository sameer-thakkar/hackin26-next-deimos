import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import { GalleryImage } from 'Components/mobile/photoGallery/GalleryImage';

import { StarSvg } from 'Assets/svg/feedPage';

import { useVariantCard } from 'Contexts/variantContext';
import { truncateNumber } from 'Utils/gen';
import { getProduct } from 'Utils/stateUtils';

import { setVariantFlow } from 'Actions/booking';

import { strings } from 'Constants/strings';

import {
	CarouselContainer,
	ProductDescriptionWrapper,
	ProductDisplayWrapper,
	RatingsWrapper,
	SwipeContainer,
} from './styles';

type CarouselImage = {
	url: string;
	alt: string;
};

export const ProductHeader = () => {
	const productDisplayRef = useRef<HTMLDivElement>(null);

	const { tgid } = useVariantCard();

	const dispatch = useDispatch();

	useEffect(() => {
		dispatch(setVariantFlow({ id: tgid, isExperimentalFlow: true }));
	}, []);

	const {
		name: headerTitle,
		reviewsDetails: { averageRating, ratingsCount, showRatings },
		imageUploads,
	} = useSelector(state => getProduct(state, tgid));

	const renderImagemageUploads = useCallback(
		(item: CarouselImage) => (
			<div key={item.alt} className='carousel-image'>
				<GalleryImage item={item} height={68} width={96} />
			</div>
		),
		[],
	);

	return (
		<ProductDisplayWrapper ref={productDisplayRef}>
			<ProductDescriptionWrapper>
				<SwipeContainer>
					<CarouselContainer>
						{renderImagemageUploads(imageUploads[0])}
					</CarouselContainer>
				</SwipeContainer>
				<div>
					<RatingsWrapper>
						<Conditional if={showRatings}>
							<StarSvg className='star-svg' />
						</Conditional>
						<span>
							{showRatings ? averageRating : strings.CMN_NEW}
						</span>
						<Conditional if={showRatings}>
							<>
								<span className='total-ratings'>
									({truncateNumber(ratingsCount)})
								</span>
							</>
						</Conditional>
					</RatingsWrapper>
					<h2>{headerTitle}</h2>
				</div>
			</ProductDescriptionWrapper>
		</ProductDisplayWrapper>
	);
};
