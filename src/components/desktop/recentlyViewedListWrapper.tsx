import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';
import styled from 'styled-components';

import DummyProductCard from 'Components/common/dummyProductCard';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LateralCarousel from 'Components/common/lateralCarousel';
import ProductCardComponent from 'Components/common/productCardComponent';

import {
	getCurrentCityCode,
	getProductCard,
	getRecentlyViewedProductIds,
} from 'Utils/stateUtils';

import { fetchRecentProductIdList } from 'Thunks/productList';

import { GLOBAL_CITY_CODE } from 'Constants/constants';

const ListWrapper = styled.div`
	width: 120rem;
	margin-top: 2rem;
`;
type Props = {
	onScrollIntoView: any;
	className?: string;
	showCityName?: boolean;
	elementsToShow?: number;
	elementsToSlide?: number;
	lang?: string;
	title: string;
	currentCityCode: string;
	productIds: any[];
	fullWidthCards?: boolean;
	fetchProductIdListFromLocal: (cityCode?: string) => void;
};
const RecentlyViewedListWrapper = ({
	elementsToShow = 4,
	elementsToSlide = 2,
	onScrollIntoView,
	title,
	currentCityCode,
	fetchProductIdListFromLocal,
	productIds,
	showCityName = true,
}: Props) => {
	useEffect(() => {
		fetchProductIdListFromLocal(currentCityCode);
	}, [currentCityCode, fetchProductIdListFromLocal]);

	if (!productIds.length) return null;

	const settings = {
		elementsToSlide: elementsToSlide ? elementsToSlide : elementsToShow - 1,
		elementsToShow,
	};

	return (
		<section className='core-column-container'>
			<FeedSectionHeader
				onScrollIntoView={onScrollIntoView}
				title={title}
			/>
			<ListWrapper>
				<LateralCarousel {...settings}>
					{productIds.map((id, index) => {
						const cardClassNames = classNames({
							'product-card-v2': id,
							'dummy-product-card': !id,
							'product-card-on-visible': true,
						});

						return id ? (
							<ProductCardComponent
								key={id}
								//@ts-expect-error
								cardIndex={index}
								id={id}
								className={cardClassNames}
								showCityName={showCityName}
								renderImageInServer={false}
								isRecentlyViewed
							/>
						) : (
							<DummyProductCard
								className='product-card-wrap'
								key={index}
							/>
						);
					})}
				</LateralCarousel>
			</ListWrapper>
		</section>
	);
};

const mapStateToProps = (state: any) => {
	const cityCode = getCurrentCityCode(state);

	let productIds = getRecentlyViewedProductIds(
		state,
		cityCode || GLOBAL_CITY_CODE,
	);
	productIds =
		productIds
			?.map((id: any) => getProductCard(state, id))
			?.map((p: any) => p?.id) ?? [];

	return {
		productIds,
		currentCityCode: cityCode || GLOBAL_CITY_CODE,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	fetchProductIdListFromLocal(cityCode = GLOBAL_CITY_CODE) {
		dispatch(
			fetchRecentProductIdList({
				cityCode: cityCode,
			}),
		);
	},
});

export default connect(
	mapStateToProps,
	mapDispatchToProps,
)(RecentlyViewedListWrapper);
