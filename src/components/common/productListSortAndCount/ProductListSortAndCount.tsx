import { Box, Text } from '@headout/eevee';

import { SortOrder } from 'Components/common/productListSortAndCount/components/sortOrder';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { productListSortAndCountStyles } from './styles';
import type { TProductListSortAndCountProps } from './types';

const ProductListSortAndCount = ({
	isLoading,
	totalItems,
	cityCode,
	productIds,
	location,
	pageSortingParams,
	setPageSortingParams,
	fetchTopExperiencesProducts,
	isMobile = false,
	showRecommended = false,
	defaultSortMode = 'POPULARITY',
	isAutomatedProductRankings = true,
}: TProductListSortAndCountProps) => {
	const intl = useIntlAdapter();
	const styles = productListSortAndCountStyles({ isMobile });

	return (
		<Box className={styles.container}>
			<Text as='p' className={styles.countText}>
				{isLoading
					? intl.t('LOADING')
					: totalItems > 1
					? intl.formatMessage(
							'CATEGORY_PAGE.NUMBERS_OF_EXPERIENCES',
							totalItems || 0,
					  )
					: intl.formatMessage(
							'CATEGORY_PAGE.NUMBERS_OF_EXPERIENCE',
							totalItems || 0,
					  )}
			</Text>
			<SortOrder
				cityCode={cityCode}
				productIds={productIds.map(String)}
				location={location}
				onFetchProductList={fetchTopExperiencesProducts}
				pageSortingParams={pageSortingParams}
				setPageSortingParams={setPageSortingParams}
				totalItems={totalItems}
				isMobile={isMobile}
				showRecommended={showRecommended}
				defaultSortMode={defaultSortMode}
				isAutomatedProductRankings={isAutomatedProductRankings}
			/>
		</Box>
	);
};

ProductListSortAndCount.displayName = 'ProductListSortAndCount';

export default ProductListSortAndCount;
