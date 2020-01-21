import React from 'react';
import PropTypes from 'prop-types';
import Image from '../common/image';

/**
 * Category top card in the product list page
 *
 * @author sg
 */

class CategoryTopCard extends React.Component {
	static propTypes = {
		heading: PropTypes.string.isRequired,
		imageURL: PropTypes.string.isRequired,
		className: PropTypes.string,
		cityName: PropTypes.string,
		imageWidth: PropTypes.number.isRequired,
		imageHeight: PropTypes.number.isRequired,
	};

	getCategoryTopCard = () => (
		<div
			className={`category-top-card-wrapper ${this.props.className ||
				''}`}
		>
			<div className='category-top-card'>
				<Image
					className='category-top-image'
					url={this.props.imageURL}
					width={this.props.imageWidth}
					height={this.props.imageHeight}
					alt={this.props.heading}
					layout='fill'
				/>
				<div className='category-top-content-wrapper'>
					<div className='vertical-center'>
						<div className='vertical-content'>
							<div className='category-top-title'>
								<h1>{this.props.heading}</h1>
							</div>
							<div className='category-top-cityName'>
								<h2>{this.props.cityName}</h2>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);

	render() {
		return this.getCategoryTopCard();
	}
}

export default CategoryTopCard;
