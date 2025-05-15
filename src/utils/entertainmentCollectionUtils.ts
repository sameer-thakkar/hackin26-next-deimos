import {
	getCitiesMap,
	getCollectionById,
	getCurrentPage,
	getFetchingStatus,
} from 'Utils/stateUtils';

export type TEntertainmentCollectionPageOwnProps = {
	id: string;
	cityCode: string;
	lang?: string;
	isDesktop?: boolean;
};

export const mapStateToProps = (
	state: object,
	ownProps: TEntertainmentCollectionPageOwnProps,
) => ({
	collectionsInfo: getCollectionById(state, ownProps.id),
	citiesMap: getCitiesMap(state),
	isFetching: getFetchingStatus(state),
	pageType: getCurrentPage(state),
});
