import { CUSTOM_DIMENSIONS_KEYS } from 'Constants/constants';
import Analytics from './analytics';
import LocalStoreUtils from './localStoreUtils';

class AnalyticsUtils {
	static setCustomDimensions = values => {
		const {
			hsId,
			currentCity,
			currentPageType,
			currentLanguage,
			pageId,
			lastVisitedCategoryId,
			lastVisitedCategoryName,
		} = values;
		Object.values(CUSTOM_DIMENSIONS_KEYS).forEach(key => {
			switch (key) {
				case CUSTOM_DIMENSIONS_KEYS.SIGNED_IN:
					Analytics.sendVariableToDataLayer({
						name: key,
						value: false,
					});
					break;
				case CUSTOM_DIMENSIONS_KEYS.HSID:
					Analytics.sendVariableToDataLayer({
						name: key,
						value: hsId,
					});
					break;
				case CUSTOM_DIMENSIONS_KEYS.CITY:
					Analytics.sendVariableToDataLayer({
						name: key,
						value: currentCity,
					});
					break;
				case CUSTOM_DIMENSIONS_KEYS.PAGE_TYPE:
					Analytics.sendVariableToDataLayer({
						name: key,
						value: currentPageType,
					});
					break;
				case CUSTOM_DIMENSIONS_KEYS.LANGUAGE:
					Analytics.sendVariableToDataLayer({
						name: key,
						value: currentLanguage,
					});
					break;
				case CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_ID:
					Analytics.sendVariableToDataLayer({
						name: key,
						value: lastVisitedCategoryId,
					});
					break;
				case CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_NAME:
					Analytics.sendVariableToDataLayer({
						name: key,
						value: lastVisitedCategoryName,
					});
					break;
				case CUSTOM_DIMENSIONS_KEYS.PAGE_ID:
					Analytics.sendVariableToDataLayer({
						name: key,
						value: pageId,
					});
					break;
				default:
					break;
			}
		});
	};

	// Updating Custom Dimension by saving it to local Storage  : Last Visited Category
	static storeLastVisitedCategory = category => {
		const { displayName, id } = category;
		LocalStoreUtils.write(
			CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_ID,
			id,
		);
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_ID,
			value: id,
		});
		LocalStoreUtils.write(
			CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_NAME,
			displayName,
		);
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_NAME,
			value: displayName,
		});
	};

	static getLastVisitedCategoryId = () =>
		LocalStoreUtils.read(CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_ID) ||
		'not-set';

	static clearLastVisitedCategoryId = () =>
		LocalStoreUtils.remove(CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_ID);

	static getLastVisitedCategoryName = () =>
		LocalStoreUtils.read(
			CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_NAME,
		) || 'not-set';

	static clearLastVisitedCategoryValue = () =>
		LocalStoreUtils.remove(
			CUSTOM_DIMENSIONS_KEYS.LAST_VISITED_CATEGORY_NAME,
		);

	static setTopProductIds = productIds => {
		if (productIds) {
			const topProductIds = productIds.toJS();
			let top10ProductIds = topProductIds;
			if (topProductIds.length > 10) {
				top10ProductIds = topProductIds.splice(0, 10);
			}
			Analytics.sendVariableToDataLayer({
				name: CUSTOM_DIMENSIONS_KEYS.TOP_PRODUCT_IDS,
				value: top10ProductIds,
			});
		}
	};
}

export default AnalyticsUtils;
