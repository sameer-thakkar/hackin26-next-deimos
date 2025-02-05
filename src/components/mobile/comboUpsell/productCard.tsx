/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef } from 'react';

import Conditional from 'Components/common/conditional';
import LH3 from 'Components/common/localizedTags/localizedHeading3';

import { ChevronRightPurpleIcon } from 'Assets/svg/desktop/bookingPage';

import { stopEventPropagation } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';

import { strings } from 'Constants/strings';

import CardBottomDrawer from './cardBottomDrawer';
import type { MComboUpsell } from './interfaces';
import PriceBlock from './priceBlock';
import RatingsBlock from './ratingsBlock';
import {
	UpsellCardContent,
	UpsellCardImage,
	UpsellCardMoreDetailsContainer,
	UpsellCardSelectCircle,
	UpsellExperienceCardInner,
	UpsellProductCardStyled,
} from './styles';

const EXPERIENCE_IMAGE_DIMENSIONS = {
	WIDTH: 115,
	HEIGHT: 155,
};

const ICON_DIMENSIONS = {
	width: '10',
	height: '10',
};

interface IUpsellProductCard {
	averageRating: number;
	comboDiscount: number;
	comboTourGroupId: number;
	defaultSelectedDate: string;
	imageURL: string;
	isCardSelected: boolean;
	listingPrice: MComboUpsell.IListingPrice;
	onDateSelectionDrawerOpen: (...args: any) => void;
	onMoreDetailsCTAClicked: () => void;
	onPaxSelectionDrawerOpen: (...args: any) => void;
	onProductCardClick: () => void;
	onTimeSelectionDrawerOpen: (...args: any) => void;
	productName: string;
	upsellProductTourId: number;
	ratingCount: number;
	hasFlexiStartTime: boolean;
}

const UpsellProductCard = ({
	averageRating,
	comboDiscount,
	comboTourGroupId,
	defaultSelectedDate,
	imageURL,
	isCardSelected,
	listingPrice,
	onDateSelectionDrawerOpen,
	onMoreDetailsCTAClicked,
	onPaxSelectionDrawerOpen,
	onProductCardClick,
	onTimeSelectionDrawerOpen,
	productName,
	upsellProductTourId,
	ratingCount,
	hasFlexiStartTime,
}: IUpsellProductCard) => {
	const cardRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (isCardSelected && cardRef.current) {
			const cardRect = cardRef.current.getBoundingClientRect();
			const isCardVisible =
				cardRect.top >= 0 &&
				cardRect.left >= 0 &&
				cardRect.bottom <=
					(window.innerHeight ||
						document.documentElement.clientHeight) &&
				cardRect.right <=
					(window.innerWidth || document.documentElement.clientWidth);

			if (!isCardVisible) {
				cardRef.current.scrollIntoView({
					behavior: 'smooth',
					block: 'center',
				});
			}
		}
	}, [isCardSelected]);

	return (
		<UpsellProductCardStyled $isSelected={isCardSelected}>
			<div onClick={onProductCardClick} ref={cardRef}>
				<UpsellExperienceCardInner>
					<UpsellCardImage $isSelected={isCardSelected}>
						<img
							src={getImgixUrl({
								height: EXPERIENCE_IMAGE_DIMENSIONS.HEIGHT,
								url: imageURL,
								width: EXPERIENCE_IMAGE_DIMENSIONS.WIDTH,
							})}
							className='upsell-card-image'
						/>
					</UpsellCardImage>
					<UpsellCardContent>
						<RatingsBlock
							averageRating={averageRating}
							ratingsCount={ratingCount}
							type='CARD'
						/>
						<LH3 className='upsell-card-exp-name line-clamp'>
							{productName}
						</LH3>
						<UpsellCardMoreDetailsContainer>
							<div
								className='upsell-more-details-text'
								onClick={(
									event: React.MouseEvent<HTMLDivElement>,
								) => {
									stopEventPropagation(
										event,
										onMoreDetailsCTAClicked,
									);
								}}
							>
								{strings.COMBO_UPSELL.PRODUCT_MORE_DETAILS}
							</div>
							<ChevronRightPurpleIcon
								color={'#8000FF'}
								className='upsell-info-icon'
								height={ICON_DIMENSIONS.height}
								width={ICON_DIMENSIONS.width}
							/>
						</UpsellCardMoreDetailsContainer>
						<PriceBlock
							listingPrice={listingPrice}
							type={'CARD'}
							comboDiscount={comboDiscount}
						/>
					</UpsellCardContent>
					<div>
						<UpsellCardSelectCircle $isSelected={isCardSelected}>
							<div className='upsell-card-select-inner'></div>
						</UpsellCardSelectCircle>
					</div>
				</UpsellExperienceCardInner>
				<Conditional if={isCardSelected}>
					<CardBottomDrawer
						comboTourGroupId={comboTourGroupId}
						defaultSelectedDate={defaultSelectedDate}
						onDateSelectionDrawerOpen={onDateSelectionDrawerOpen}
						onPaxSelectionDrawerOpen={onPaxSelectionDrawerOpen}
						onTimeSelectionDrawerOpen={onTimeSelectionDrawerOpen}
						upsellProductTourId={upsellProductTourId}
						hasFlexiStartTime={hasFlexiStartTime}
					/>
				</Conditional>
			</div>
		</UpsellProductCardStyled>
	);
};

export default UpsellProductCard;
