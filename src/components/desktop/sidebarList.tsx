import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { getCategoryUrl } from 'Utils/categoryUtils';
// @ts-expect-error TS(2305): Module '"Utils/stateUtils"' has no exported member... Remove this comment to see the full error message
import { getCategoriesMap, getCategoryIds } from 'Utils/stateUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';

import { SORT_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import Sidebar from '../common/sidebar';

type SidebarListElementsProps = {
	cityCode?: string;
	categories?: any;
	currentPageUrl?: string;
};

class SidebarListElements extends React.PureComponent<SidebarListElementsProps> {
	getSidebarBrowseItems = () => [
		{
			displayText: strings.DPCP_SIDE_BAR_ALL_EXP,
			clickUrl: `/tours/${getWebPathString(
				this.props.cityCode,
			)}?tags=featured`,
		},
		{
			displayText: strings.DPCP_SIDE_BAR_BEST_SELLING,
			clickUrl: `/tours/${getWebPathString(
				this.props.cityCode,
			)}?sort-type=${SORT_TYPE.POPULARITY}`,
		},
		{
			displayText: strings.DPCP_SIDE_BAR_TRENDING_NOW,
			clickUrl: `/tours/${getWebPathString(
				this.props.cityCode,
			)}?sort-type=${SORT_TYPE.TRENDING}`,
		},
	];

	getSidebarSuggestedCollections = () =>
		this.props.categories.map((category: any) => ({
			displayText: category?.displayName,
			clickUrl: `${getCategoryUrl({ category })}`,
		}));

	render() {
		const { currentPageUrl } = this.props;
		return (
			<div className='sidebars-wrapper'>
				<Sidebar
					title='Browse Products'
					sidebarObjects={this.getSidebarBrowseItems()}
					currentPageUrl={currentPageUrl}
					className='capitalized'
				/>
				<Sidebar
					title='Suggested Collections'
					sidebarObjects={this.getSidebarSuggestedCollections()}
					currentPageUrl={currentPageUrl}
				/>
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const currentPageUrl = `${location.pathname}${location.search}`;
	const cityCode = getApiString(ownProps.router.query.city);
	const categoriesMap = getCategoriesMap(state);
	const categoryIds = getCategoryIds(state, cityCode);
	const categories = categoryIds
		.map((id: any) => categoriesMap?.[String(id)])
		.filter((x: any) => x !== null);
	return {
		currentPageUrl,
		cityCode,
		categories,
	};
};

const SidebarList = withRouter(connect(mapStateToProps)(SidebarListElements));

export default SidebarList;
