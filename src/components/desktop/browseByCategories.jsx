import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import CategoryUtils from 'Utils/categoryUtils';
import HeaderCategories from 'Containers/desktop/headerCategories';
import CategoryImage from './categoryImage';
import EmbedSvg from '../core/common/embedSVG';

class BrowseByCategories extends React.Component {
	constructor(props) {
		super(props);
		this.state = {
			superCategoryId: '-1',
			showFullMenu: false,
		};
		const tourListPageSVG = require('Static/svg/tour-list-page.svg');
		this.downArrowSvg = (
			<EmbedSvg
				path={tourListPageSVG}
				symbolID='down-no-tail-arrow'
				className='child-link-svg'
			/>
		);
	}

	componentWillReceiveProps(nextProps) {
		const { currentCityCode } = this.props;
		if (
			nextProps.currentCityCode !== currentCityCode &&
			nextProps.superCategories
		) {
			const firstSuperCategory = nextProps.superCategories.first();
			if (firstSuperCategory)
				this.setSuperCategoryId(firstSuperCategory.get('id'));
		}
	}

	setSuperCategoryId = id => {
		this.setState({
			superCategoryId: id,
			showFullMenu: true,
		});
	};

	getSuperCategories() {
		const superCategoryId = this.state.superCategoryId;
		const { superCategories, paramLang } = this.props;
		return (
			<div className='left-navigation'>
				{superCategories.map((d, i) => {
					const category = d.toJS();
					const { id, childrenIds, displayName } = category;
					return (
						<div className={`left-nav-anchor ${
							superCategoryId === id ? 'active' : ''
						}`} >
							<Link
								href={CategoryUtils.getCategoryUrl({
									category: d,
									paramLang,
								})}
								key={i}
								className={`left-nav-anchor ${
									superCategoryId === id ? 'active' : ''
								}`}
								onMouseEnter={() => this.setSuperCategoryId(id)}
							>
								<div>
									<span>{displayName}</span>
									{childrenIds.size > 0 ? this.downArrowSvg : null}
								</div>
							</Link>
						</div>
					);
				})}
			</div>
		);
	}

	getImage() {
		const { superCategories } = this.props;
		const superCategoryId = this.state.superCategoryId;
		return (
			<CategoryImage
				categories={superCategories}
				currentHoveredItemId={superCategoryId}
			/>
		);
	}

	render = () => {
		const { superCategories, linkProps, paramLang } = this.props;
		const { showFullMenu, superCategoryId } = this.state;
		const hasChildren = superCategories.find(
			x => x.get('childrenIds').size > 0,
		);
		if (superCategories && superCategories.size > 0) {
			return (
				<div
					className={`content-wrapper browse-by-categories-wrapper ${
						hasChildren ? 'has-children' : ''
					} ${showFullMenu ? 'show-full-menu' : ''}`.trim()}
				>
					{this.getSuperCategories()}
					{hasChildren && showFullMenu ? (
						<div className='full-menu'>
							<HeaderCategories
								paramLang={paramLang}
								superCategoryId={superCategoryId}
								linkProps={linkProps}
							/>
							{this.getImage()}
						</div>
					) : null}
				</div>
			);
		}
		return null;
	};
}

BrowseByCategories.propTypes = {
	superCategories: PropTypes.object,
	currentCityCode: PropTypes.string,
	to: PropTypes.string,
	paramLang: PropTypes.string,
	onClick: PropTypes.func,
	linkProps: PropTypes.object,
};

export default BrowseByCategories;
