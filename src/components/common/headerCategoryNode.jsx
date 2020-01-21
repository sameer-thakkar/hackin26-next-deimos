import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import CategoryUtils from 'Utils/categoryUtils';
import HeaderCategoryLeaf from './headerCategoryLeaf';
import EmbedSvg from '../core/common/embedSVG';
import Conditional from '../core/common/conditional';

class HeaderCategoryNode extends React.PureComponent {
	static propTypes = {
		nodeCategory: PropTypes.object,
		leafCategories: PropTypes.object,
		moreCount: PropTypes.number,
		hideLeaves: PropTypes.bool,
	};

	static defaultProps = {
		moreCount: 0,
		hideLeaves: false,
	};

	constructor(props) {
		super(props);
		this.tourListPageSVG = require('../../../static/svg/tour-list-page.svg');
	}

	getSubCategories() {
		const { leafCategories } = this.props;
		return leafCategories.map((d, i) => (
			<HeaderCategoryLeaf
				to={CategoryUtils.getCategoryUrl({ category: d })}
				key={i}
				rel='nofollow'
				displayName={d.get('displayName')}
			/>
		));
	}
	render() {
		const { nodeCategory, hideLeaves, moreCount } = this.props;
		const { displayName, childrenIds } = nodeCategory;
		const categoryLink = CategoryUtils.getCategoryUrl({
			category: nodeCategory,
		});
		const hasLeaves = childrenIds && childrenIds.size > 0;
		let viewMore = null;
		if (hasLeaves && moreCount === 0) {
			viewMore = <br />;
		} else if (hasLeaves && !hideLeaves && moreCount > 0) {
			viewMore = (
				<Link to={categoryLink} className='view-more' rel='nofollow'>
					+{moreCount} more
				</Link>
			);
		}
		return (
			<Conditional if={categoryLink}>
				<div className='node'>
					<Link
						to={categoryLink}
						className='node-link'
						rel='nofollow'
					>
						<span>{displayName}</span>
						<Conditional if={hasLeaves}>
							<EmbedSvg
								path={this.tourListPageSVG}
								symbolID='down-no-tail-arrow'
								className='child-link-svg'
							/>
						</Conditional>
					</Link>
					<Conditional if={!hideLeaves}>
						{this.getSubCategories()}
					</Conditional>
					{viewMore}
				</div>
			</Conditional>
		);
	}
}

export default HeaderCategoryNode;
