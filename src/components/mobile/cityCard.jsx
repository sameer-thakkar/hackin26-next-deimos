import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import LazyImage from 'Components/core/common/lazyImage';

/**
 * City card component throughout the app
 *
 * @author: sg
 */

class CityCard extends React.Component {
	static propTypes = {
		city: PropTypes.object.isRequired,
		className: PropTypes.string,
		clickUrl: PropTypes.string,
	};

	getCityCard = () => (
		<Link
			className='category-card-link-wrapper block'
			href={this.props.clickUrl}
		>
			<a className='category-card-link-wrapper block'>
				<div
					className={`city-card-wrapper ${this.props.className ||
						''}`}
				>
					<div className='city-card'>
						<LazyImage
							className='city-image'
							url={this.props.city.get('imageURL')}
							width={60}
							height={60}
							alt={this.props.city.get('displayName')}
							render={false}
						/>
						<div className='city-content-wrapper'>
							<div className='city-title'>
								<span>
									{this.props.city.get('displayName')}
								</span>
							</div>
							<div className='city-tag-line'>
								<span>{this.props.city.get('tagLine')}</span>
							</div>
						</div>
					</div>
				</div>
			</a>
		</Link>
	);

	render() {
		return this.getCityCard();
	}
}

export default CityCard;
