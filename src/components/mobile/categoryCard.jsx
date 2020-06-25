/* eslint-disable jsx-a11y/anchor-is-valid */
import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import Image from 'Components/core/common/image';

/**
 * This is the category card which will be used through out the app
 *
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
		clickUrlHref: PropTypes.string,
		showCityName: PropTypes.bool,
	};

	static defaultProps = {
		showCityName: true,
	};

	componentName = 'category-card';

	render() {
		const {
			moreText,
			title,
			clickUrl,
			className,
			cityName,
			imageURL,
			showCityName,
			clickUrlHref,
		} = this.props;
		const titleText = moreText || title;
		return (
			<Link prefetch={false} href={clickUrlHref} as={clickUrl}>
				<a className='category-card-link-wrapper block'>
					<div
						className={`category-card-wrapper ${className || ''} ${
							cityName ? '' : 'no-city-name'
						}`}
					>
						<div className='category-card'>
							<div className='square-shape' />
							<Image
								className='category-image'
								url={imageURL}
								width={180}
								height={180}
								alt={titleText}
								render={true}
								layout='fill'
							/>
							<div className='category-content-wrapper'>
								{this.svg}
								<div className='category-title'>
									<h2 className='title-text'>{titleText}</h2>
								</div>
								{cityName && showCityName ? (
									<div className='category-cityName'>
										<span>{cityName}</span>
									</div>
								) : (
									''
								)}
							</div>
						</div>
					</div>
				</a>
			</Link>
		);
	}
}

export default CategoryCard;
