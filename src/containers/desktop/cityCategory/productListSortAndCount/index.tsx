import type { TProductListSortAndCountProps } from 'Containers/desktop/cityCategory/productListSortAndCount/interface';
import { StyledProductListSortAndCountContainer } from 'Containers/desktop/cityCategory/productListSortAndCount/styles';

import LP from 'Components/common/localizedTags/localizedParagraph';
import { SortOrders } from 'Components/desktop/sortOrders';

import { strings } from 'Constants/strings';

const ProductListSortAndCount = ({
	isLoading,
	totalItems,
	cityCode,
	categoryId,
	productIds,
	location,
	subCategoryId,
	pageSortingParams,
	setPageSortingParams,
	fetchTopExperiencesProducts,
}: TProductListSortAndCountProps) => {
	return (
		<StyledProductListSortAndCountContainer>
			<LP className='product-count-text'>
				{isLoading
					? strings.LOADING
					: totalItems > 1
					? strings.formatString(
							strings.CATEGORY_PAGE.NUMBERS_OF_EXPERIENCES,
							totalItems || 0,
					  )
					: strings.formatString(
							strings.CATEGORY_PAGE.NUMBERS_OF_EXPERIENCE,
							totalItems || 0,
					  )}
			</LP>
			<SortOrders
				cityCode={cityCode}
				categoryId={categoryId}
				productIds={productIds}
				location={location}
				onFetchProductList={fetchTopExperiencesProducts}
				subCategoryId={subCategoryId}
				pageSortingParams={pageSortingParams}
				setPageSortingParams={setPageSortingParams}
				totalItems={totalItems}
			/>
		</StyledProductListSortAndCountContainer>
	);
};

export default ProductListSortAndCount;
