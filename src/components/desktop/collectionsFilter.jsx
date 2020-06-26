import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import CategoryUtils from 'Utils/categoryUtils';
import EmbedSvg from '../core/common/embedSVG';

class CollectionsFilter extends React.PureComponent {
	constructor(props) {
		super(props);
		this.state = {
			parentBreadCrumbs: new List(),
		};
		this.tourListPageSVG = require('Static/svg/tour-list-page.svg');
	}

	componentDidMount() {
		this.setActiveNode();
	}

	componentDidUpdate(prevProps) {
		if (this.props.currentCategoryId !== prevProps.currentCategoryId) {
			this.setActiveNode();
		}
	}

	getCategoriesFromIds(ids) {
		return ids
			.filter((x) => this.props.categoryStore.get('byId').has(String(x)))
			.map((x) => this.props.categoryStore.getIn(['byId', String(x)]))
			.filter((x) => x !== null)
			.sortBy((x) => x.get('name'));
	}

	getCategoryById(id) {
		const { categoryStore } = this.props;
		return categoryStore.hasIn(['byId', String(id)])
			? categoryStore.getIn(['byId', String(id)])
			: null;
	}

	setActiveNode = (categoryId) => {
		const currentCategoryId = !categoryId
			? this.props.currentCategoryId
			: categoryId;
		const currentCategory = this.getCategoryById(currentCategoryId);
		let parentBreadCrumbs = currentCategoryId
			? List.of(currentCategoryId)
			: null;
		if (currentCategory && !currentCategory.get('super')) {
			let parentCategoryIds = currentCategory.get('parentIds');

			// NOTE: there can be a cycle in this traversal, keeping up-to 3 levels
			while (parentCategoryIds.size > 0) {
				parentBreadCrumbs = parentBreadCrumbs.unshift(
					parentCategoryIds.first(),
				);
				const tempParent = this.getCategoryById(
					parentCategoryIds.first(),
				);
				if (tempParent) {
					parentCategoryIds = tempParent.get('parentIds');
					if (
						tempParent.get('super') ||
						parentBreadCrumbs.size >= 3
					) {
						break;
					}
				}
			}
		}
		this.setState({ parentBreadCrumbs });
	};

	mapCategoryToLink = (category, level = 1) => {
		const { currentCategoryId, params } = this.props;
		const { parentBreadCrumbs } = this.state;
		const { displayName, id, childrenIds } = category;

		// NOTE: open tree for the shortest path to current category
		const showChildren =
			parentBreadCrumbs.contains(id) &&
			parentBreadCrumbs.indexOf(id) <= level &&
			childrenIds.size > 0 &&
			level <= 2;

		// NOTE: there can be a diff. path to current category, highlight the one we identified
		const selectedCategory =
			id === currentCategoryId && level === parentBreadCrumbs.size;
		const className = `category-link-text ${
			selectedCategory ? 'highlighted' : ''
		} ${showChildren ? 'show-children' : ''}`;
		const { lang } = params;
		const categoryUrl = `${CategoryUtils.getCategoryUrl({
			category,
			paramLang: lang,
			withBase: false,
		})}?filters=1`;
		return (
			<div className='category-link' key={id}>
				<Link
					as={categoryUrl}
					href={`${
						lang ? '/[lang]' : ''
					}/category/[id]/[...slug]?filters=1`}
				>
					<a className={className}>
						<span className='category-display-name'>
							{displayName}
						</span>
						{childrenIds.size > 0 ? (
							<EmbedSvg
								path={this.tourListPageSVG}
								symbolID='down-no-tail-arrow'
								className='category-link-svg'
							/>
						) : null}
					</a>
				</Link>
				<div
					className={`children-categories-div ${
						childrenIds.size > 0 ? 'has-children' : ''
					}`}
				>
					{showChildren
						? this.getCategoriesFromIds(childrenIds).map((cat) =>
								this.mapCategoryToLink(cat, level + 1),
						  )
						: null}
				</div>
			</div>
		);
	};

	render() {
		const { categories } = this.props;
		return (
			<div className='collections-filter'>
				<div className='category-links-container'>
					{categories.map((x) => this.mapCategoryToLink(x, 1))}
				</div>
			</div>
		);
	}
}

CollectionsFilter.propTypes = {
	params: PropTypes.object.isRequired,
	categories: PropTypes.instanceOf(List).isRequired,
	categoryStore: PropTypes.object.isRequired,
	currentCategoryId: PropTypes.string,
	onCategorySelected: PropTypes.func.isRequired,
};

export default CollectionsFilter;
