import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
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
		paramLang: PropTypes.string,
	};

	static defaultProps = {
		moreCount: 0,
		hideLeaves: false,
	};

	constructor(props) {
		super(props);
		this.tourListPageSVG = require('Static/svg/tour-list-page.svg');
	}

	getSubCategories() {
		const { leafCategories, paramLang, hideLeaves } = this.props;
		if (hideLeaves) return null;
		return leafCategories.map((d, i) => (
			<HeaderCategoryLeaf
				to={CategoryUtils.getCategoryUrl({ category: d, paramLang })}
				key={i}
				href={`${paramLang ? '/[lang]' : ''}/category/[id]/[...slug]`}
				rel='nofollow'
				displayName={d.get('displayName')}
			/>
		));
	}
	render() {
		const { nodeCategory, hideLeaves, moreCount, paramLang } = this.props;
		const { displayName, childrenIds } = nodeCategory;
		const categoryLink = CategoryUtils.getCategoryUrl({
			category: nodeCategory,
			paramLang,
		});
		const hasLeaves = childrenIds && childrenIds.size > 0;
		let viewMore = null;
		if (hasLeaves && moreCount === 0) {
			viewMore = <br />;
		} else if (hasLeaves && !hideLeaves && moreCount > 0) {
			viewMore = (
				<Link
					as={categoryLink}
					href={`${
						paramLang ? '/[lang]' : ''
					}/category/[id]/[...slug]`}
				>
					<a className='view-more' rel='nofollow'>
						+{moreCount} more
					</a>
				</Link>
			);
		}
		return (
			<Conditional if={categoryLink}>
				<div className='node'>
					<Link
						href={`${
							paramLang ? '/[lang]' : ''
						}/category/[id]/[...slug]`}
						as={categoryLink}
					>
						<a className='node-link' rel='nofollow'>
							<span>{displayName}</span>
							<Conditional if={hasLeaves}>
								<EmbedSvg
									path={this.tourListPageSVG}
									symbolID='down-no-tail-arrow'
									className='child-link-svg'
								/>
							</Conditional>
						</a>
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
