import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import LazyImage from '../core/common/lazyImage';
import StateUtils from 'Utils/stateUtils';
import CategoryUtils from 'Utils/categoryUtils';

class CategoryElements extends React.PureComponent {
	getCategory = () => {
		const { imageWidth, imageHeight, category, className } = this.props;
		const { displayName, cardImageUrl } = category;
		return (
			<div className={`category-wrapper ${className || ''}`}>
				<div className='category-scaling-wrapper'>
					<LazyImage
						className='category-image'
						alt={displayName}
						url={cardImageUrl}
						width={imageWidth || 75}
						height={imageHeight || 75}
						render={false}
					/>
					<div className='category-name'>
						<div className='vertical-center'>
							<div className='vertical-content'>
								<span>{displayName}</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	};

	componentName = 'category';

	render() {
		const { clickUrl, openInNewTab, paramLang } = this.props;
		return openInNewTab ? (
			<Link
				href={`${paramLang ? '/[lang]' : ''}/category/[id]/[...slug]`}
				as={clickUrl}
			>
				<a className='block' rel='noreferrer noopener' target='_blank'>
					{this.getCategory()}
				</a>
			</Link>
		) : (
			<Link
				as={clickUrl}
				href={`${paramLang ? '/[lang]' : ''}/category/[id]/[...slug]`}
			>
				<a className='block'>{this.getCategory()}</a>
			</Link>
		);
	}
}

CategoryElements.propTypes = {
	category: PropTypes.object.isRequired,
	className: PropTypes.string,
	imageWidth: PropTypes.number,
	imageHeight: PropTypes.number,
	openInNewTab: PropTypes.bool,
	clickUrl: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => {
	const paramLang = ownProps.router.query.lang;
	const category = StateUtils.getCategory(state, ownProps.categoryId);
	const clickUrl = CategoryUtils.getCategoryUrl({ category, paramLang });
	return { category, clickUrl, paramLang };
};

const Category = withRouter(connect(mapStateToProps)(CategoryElements));

Category.propTypes = {
	categoryId: PropTypes.string.isRequired,
	className: PropTypes.string,
	imageWidth: PropTypes.number,
	imageHeight: PropTypes.number,
	openInNewTab: PropTypes.bool,
};

export default Category;
