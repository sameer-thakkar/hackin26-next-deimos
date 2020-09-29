import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import HeaderCategoryNode from 'Components/common/headerCategoryNode';
import HeaderCategoryLeaf from 'Components/common/headerCategoryLeaf';
import { getCategoryUrl } from 'Utils/categoryUtils';
import { getCategoryMap } from 'Utils/stateUtils';
import ViewAllProducts from 'Components/common/viewAllProducts';

/**
 * @TODO - Rewrite this component.
 * Following things need to be done.
 * 1.) Created doc explaining the login and intentions behind this components.
 * 2.) computeList is written very badly, it has 6 level of deep nesting.
 * 	   Unreadable at this point. Split into smaller functions.
 * 3.) Don't use array to contain Reactelements,
 * 	   This is an anti pattern and difficult to follow while reading or debugging the code.
 * 	   Ideal way should be to create/compute data and render things based on it.
 */
export class HeaderCategoriesElements extends React.PureComponent {
	static propTypes = {
		paramLang: PropTypes.string,
		superCategoryId: PropTypes.string,
		nodes: PropTypes.object,
	};

	getList() {
		const computedList = [];
		const columnElements = this.computeList();
		columnElements.forEach(d => {
			if (d.length > 0) {
				computedList.push(d);
			}
		});
		return computedList.map((column, i) => (
			<div className='column' key={i}>
				{column}
			</div>
		));
	}

	getFilledColumns = columnElements =>
		columnElements.filter(column => column.length > 0).length;

	computeList() {
		/**
		 * The algorithm or the so called algorithm gives the browse by categories
		 * What it does is creates four columns, in which we push the HeaderNodes
		 * and makes sure the every node is pushed even when the total elements
		 * are greater than the elements the component can accomodate
		 * It also ensures to push 'View More' when the node overflows any column
		 */
		const { nodes, paramLang } = this.props;
		const columnElements = [[], [], [], []];
		const nodeElements = nodes.size;
		let totalElements = nodeElements;
		nodes.forEach(d => {
			totalElements += d.leaves.size; // Total elements include the header andthe children combined
		});
		const columnElementsCount = 12;
		const elementsShown = columnElementsCount * 4;
		const columnElementsLength = columnElements.length;

		// If we do not have to accumulate the node header
		const elementsCanBeAccumulated = totalElements < elementsShown;
		const nodesAreLessThanTotalElements = nodeElements < elementsShown;
		const allNodesAreLeaves = !nodes.some(node => node.leaves.size > 0);
		const pushNode = allNodesAreLeaves
			? this.pushLeafIntoColumn
			: this.pushNodeIntoColumn;
		if (elementsCanBeAccumulated) {
			let lengthRemaining = columnElementsCount; // Length remaining in a particular column
			let column = 0;
			nodes.forEach((d, i) => {
				const { node, leaves } = d;
				const childrenOverflow = 1 + leaves.size < lengthRemaining;
				// Do actions accordingly if the elements overflow a column

				if (childrenOverflow) {
					pushNode(columnElements[column], {
						key: i,
						nodeCategory: node,
						leafCategories: leaves,
						paramLang,
					});
					lengthRemaining -= 1 + leaves.size;
				} else {
					const moreCount = 1 + leaves.size - lengthRemaining;
					pushNode(columnElements[column], {
						key: i,
						nodeCategory: node,
						leafCategories: leaves.slice(0, lengthRemaining - 1),
						moreCount,
						paramLang,
					});
					column++;
					lengthRemaining = columnElementsCount;
				}
			});
		} else if (nodesAreLessThanTotalElements) {
			let lengthRemaining = columnElementsCount;
			let column = 0;
			/**
			 * We have to check if the space remaining (which is the total length remaining in the four columns)
			 * is less than the nodes remaining
			 * If so, then we have to push the node headers only (in the end)
			 * Every case (if conditions) has been taken care of
			 */
			nodes.forEach((d, i) => {
				const { node, leaves } = d;
				const nodeRemaining = nodeElements - i - 1;
				const spaceRemaining =
					lengthRemaining +
					(columnElementsLength - column - 1) * columnElementsCount;
				const columnsDontOverflow = column < columnElementsLength;
				if (columnsDontOverflow) {
					const nodesDontOverflow =
						nodeRemaining <= spaceRemaining - 1;
					if (nodesDontOverflow) {
						const nodeWithLeavesDoesntOverflow =
							1 + leaves.size < lengthRemaining &&
							nodeRemaining <= spaceRemaining - 1 - leaves.size;
						const nodesWithinColumnOverflow =
							nodeRemaining <
							(columnElementsLength - column - 1) *
								(columnElementsCount + 1);
						if (nodeWithLeavesDoesntOverflow) {
							pushNode(columnElements[column], {
								key: i,
								nodeCategory: node,
								leafCategories: leaves,
							});
							lengthRemaining -= 1 + leaves.size;
						} else if (nodesWithinColumnOverflow) {
							const moreCount = 1 + leaves.size - lengthRemaining;
							pushNode(columnElements[column], {
								key: i,
								nodeCategory: node,
								leafCategories: leaves.slice(
									0,
									lengthRemaining - 1,
								),
								moreCount,
							});
							column++;
							lengthRemaining = columnElementsCount;
						} else {
							const nodesInColumnRemaining =
								nodeRemaining -
								(columnElementsLength - column - 1) *
									(columnElementsCount + 1);
							if (nodesInColumnRemaining + 1 < lengthRemaining) {
								const moreCount =
									1 +
									leaves.size +
									nodesInColumnRemaining -
									lengthRemaining;
								pushNode(columnElements[column], {
									key: i,
									nodeCategory: node,
									leafCategories: leaves.slice(
										0,
										lengthRemaining -
											nodesInColumnRemaining -
											1,
									),
									moreCount,
								});
								lengthRemaining = nodesInColumnRemaining;
							} else {
								pushNode(columnElements[column], {
									key: i,
									nodeCategory: node,
									hideLeaves: true,
								});
								lengthRemaining--;
							}
						}
					} else if (lengthRemaining > 0) {
						pushNode(columnElements[column], {
							key: i,
							nodeCategory: node,
							hideLeaves: true,
						});
						lengthRemaining--;
					} else {
						column =
							column + 1 === columnElementsLength
								? column
								: column + 1;
						pushNode(columnElements[column], {
							key: i,
							nodeCategory: node,
							hideLeaves: true,
						});
						lengthRemaining = columnElementsCount - 1;
					}
				}
			});
		}
		this.filledColumns = this.getFilledColumns(columnElements);
		return columnElements;
	}

	pushNodeIntoColumn = (columnElement, props) => {
		columnElement.push(
			<HeaderCategoryNode {...props} paramLang={this.props.paramLang} />,
		);
	};

	pushLeafIntoColumn = (columnElement, props) => {
		columnElement.push(
			<HeaderCategoryLeaf
				displayName={props.nodeCategory.get('displayName')}
				to={getCategoryUrl({
					category: props.nodeCategory,
					paramLang: this.props.paramLang,
				})}
				href={`/[lang]/category/[id]/?id=${props.nodeCategory.get(
					'id',
				)}&lang=${this.props.paramLang}`}
				key={props.key}
			/>,
		);
	};

	render() {
		const categoryList = this.getList();
		const filledColumns = this.filledColumns ? this.filledColumns : 0;

		return (
			<div className={`center-list filled-column-${filledColumns}`}>
				<div className='column-container'>{categoryList}</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { superCategoryId } = ownProps;
	const categoryMap = getCategoryMap(state);
	const sortingMapper = id =>
		categoryMap.has(id) ? categoryMap.getIn([id, 'name']) : '';
	const childrenIds = (
		state.getIn([
			'categoryStore',
			'byId',
			String(superCategoryId),
			'childrenIds',
		]) || new List()
	).sortBy(sortingMapper);
	const nodes = childrenIds
		.map(x => {
			const node =
				state.getIn(['categoryStore', 'byId', String(x)]) || new List();
			const leaves = node.get('childrenIds')
				? node
						.get('childrenIds')
						.filter(id => categoryMap.has(id))
						.sortBy(sortingMapper)
						.map(id => categoryMap.get(id))
				: new List();
			return {
				node,
				leaves,
			};
		})
		.filter(x => x !== null);
	return {
		nodes,
	};
};

const HeaderCategories = connect(mapStateToProps)(HeaderCategoriesElements);

export default HeaderCategories;
