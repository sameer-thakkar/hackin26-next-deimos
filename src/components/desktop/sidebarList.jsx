import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import {
	getApiString,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import CategoryUtils from 'Utils/categoryUtils';
import Sidebar from '../common/sidebar';
import { strings } from 'Constants/strings';
import { SORT_TYPE } from 'Constants/constants';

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
		this.props.categories.toArray().map(category => ({
			displayText: category.get('displayName'),
			clickUrl: `${CategoryUtils.getCategoryUrl({ category })}`,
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
	cityCode: PropTypes.string.isRequired,
	categories: PropTypes.object.isRequired,
	currentPageUrl: PropTypes.string.isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const currentPageUrl = `${location.pathname}${location.search}`;
	const cityCode = getApiString(ownProps.router.query.city);
	const categoriesMap = StateUtils.getCategoriesMap(state);
	const categoryIds = StateUtils.getCategoryIds(state, cityCode);
	const categories = categoryIds
		.map(id => categoriesMap.get(String(id)))
		.filter(x => x !== null);
	return {
		currentPageUrl,
		cityCode,
		categories,
	};
};

const SidebarList = withRouter(connect(mapStateToProps)(SidebarListElements));

export default SidebarList;
