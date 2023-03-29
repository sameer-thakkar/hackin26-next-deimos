import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import { getCategoryUrl } from 'Utils/categoryUtils';
import { getCategoriesMap, getCategoryIds } from 'Utils/stateUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';

import { SORT_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import Sidebar from '../common/sidebar';

class SidebarListElements extends React.PureComponent {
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
		this.props.categories.map(category => ({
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

SidebarListElements.propTypes = {
	cityCode: PropTypes.string,
	categories: PropTypes.object,
	currentPageUrl: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => {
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
		.map(id => categoriesMap?.[String(id)])
		.filter(x => x !== null);
	return {
		currentPageUrl,
		cityCode,
		categories,
	};
};

const SidebarList = withRouter(connect(mapStateToProps)(SidebarListElements));

export default SidebarList;
