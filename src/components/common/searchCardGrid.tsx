import React from 'react';
import { connect } from 'react-redux';
import { useRouter } from 'next/router';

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
		<div className={`search-wrapper ${className}`}>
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
		</div>
	);
}

const mapStateToProps = (state: any) => ({
	citiesMap: getCitiesMap(state),
});

const SearchCardGrid = connect(mapStateToProps)(SearchCardGridElements);

export default SearchCardGrid;
