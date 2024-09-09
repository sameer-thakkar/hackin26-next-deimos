import React from 'react';
import { connect } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import SearchProductCard from 'Components/common/searchProductCard';

import { getCityDisplayName } from 'Utils/cityUtils';
import { getCitiesMap } from 'Utils/stateUtils';

type SearchCardGridProps = {
	showCityName: boolean;
	query: string;
	className?: string;
	products: any;
	citiesMap: any;
};

const SearchWrapper = styled.div`
	margin: auto;
	max-width: 75rem;
	width: 100%;

	.search-grid-wrapper {
		grid-gap: 2rem 1.4375rem;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		width: 100%;
	}

	.search-wrapper .search-grid-wrapper:after {
		clear: both;
		content: '';
		display: block;
		height: 0;
	}

	@media (max-width: 768px) {
		padding: 0 1.25rem;
		margin-bottom: 2.9375rem;

		.search-grid-wrapper {
			grid-template-columns: 1fr;
		}
	}
`;

function SearchCardGridElements({
	products,
	citiesMap,
	showCityName,
	query: searchQuery,
	className = '',
}: SearchCardGridProps) {
	const router = useRouter();
	const {
		query: { lang = 'en' },
	} = router;

	return (
		<SearchWrapper className={`search-wrapper ${className}`}>
			<div className='search-grid-wrapper'>
				{products.map((productData: any, index: any) => {
					const {
						id,
						name,
						neighbourhood,
						cityCode,
						primaryCollection,
						imageUrl,
						listingPrice,
						isHidden,
						...otherProps
					} = productData;
					const cityName = cityCode
						? getCityDisplayName(citiesMap, cityCode)
						: '';
					if (isHidden || !listingPrice) return null;

					return (
						<SearchProductCard
							name={name}
							neighbourhood={neighbourhood}
							cityName={showCityName && cityName}
							primaryCollection={primaryCollection}
							imageURL={imageUrl}
							listingPrice={listingPrice}
							clickUrl={`/${lang}/tour/${id}`}
							key={index}
							cardIndex={index}
							id={id}
							cityCode={cityCode}
							query={searchQuery}
							{...otherProps}
						/>
					);
				})}
			</div>
		</SearchWrapper>
	);
}

const mapStateToProps = (state: any) => ({
	citiesMap: getCitiesMap(state),
});

const SearchCardGrid = connect(mapStateToProps)(SearchCardGridElements);

export default SearchCardGrid;
