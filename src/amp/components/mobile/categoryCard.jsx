import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import Image from '../common/image';

/**
 * This is the category card which will be used through out the app
 *
 * @author sg
 */

class CategoryCard extends React.Component {
	static propTypes = {
		title: PropTypes.string.isRequired,
		imageURL: PropTypes.string.isRequired,
		className: PropTypes.string,
		cityName: PropTypes.string,
		clickUrl: PropTypes.string,
		svg: PropTypes.string,
		moreText: PropTypes.string,
		showCityName: PropTypes.bool,
		renderImageInServer: PropTypes.bool,
	};

	static defaultProps = {
		showCityName: true,
	};

	componentName = 'category-card';

	render() {
		const title = this.props.moreText
			? this.props.moreText
			: this.props.title;
		return (
			<Link
				className='category-card-link-wrapper block'
				to={this.props.clickUrl}
			>
				<div
					className={`category-card-wrapper ${this.props.className ||
						''} ${this.props.cityName ? '' : 'no-city-name'}`}
				>
					<div className='category-card'>
						<Image
							className='category-image'
							url={this.props.imageURL}
							width={180}
							height={180}
							alt={title}
						/>
						<div className='category-content-wrapper'>
							{this.svg}
							<div className='category-title'>
								<span>{title}</span>
							</div>
							{this.props.cityName && this.props.showCityName ? (
								<div className='category-cityName'>
									<span>{this.props.cityName}</span>
								</div>
							) : (
								''
							)}
						</div>
					</div>
				</div>
			</Link>
		);
	}
}

export default CategoryCard;
