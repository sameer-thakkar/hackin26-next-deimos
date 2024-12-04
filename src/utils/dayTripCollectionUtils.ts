import {
	getBlogsByCollectionId,
	getCitiesMap,
	getCollectionById,
	getCurrentPage,
	getFetchingStatus,
	getNearByCityCodes,
	getPoiInfo,
	getProductListByCityCode,
	getSandboxID,
} from 'Utils/stateUtils';

export type DayTripsCollectionPageOwnPropsType = {
	id: string;
	cityCode: string;
	lang?: string;
	isDesktop?: boolean;
};

export const mapStateToProps = (
	state: object,
	ownProps: DayTripsCollectionPageOwnPropsType,
) => ({
	collectionsInfo: getCollectionById(state, ownProps.id),
	citiesMap: getCitiesMap(state),
	productListInfo: getProductListByCityCode(state, ownProps.cityCode),
	isFetching: getFetchingStatus(state),
	pageType: getCurrentPage(state),
	blogPosts: getBlogsByCollectionId({ state, collectionId: ownProps.id }),
	nearByCityCodes: getNearByCityCodes(state),
	hsid: getSandboxID(state),
	poiInfo: getPoiInfo(state, { collectionID: Number(ownProps.id) })?.[0],
});
