import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import Image from 'Components/core/common/lazyImage';

class CircularCategory extends React.PureComponent {
	static propTypes = {
		title: PropTypes.string.isRequired,
		imageURL: PropTypes.string.isRequired,
		className: PropTypes.string,
		clickUrl: PropTypes.string,
		moreText: PropTypes.string,
		renderImageInServer: PropTypes.bool,
	};

	static defaultProps = {
		showCityName: true,
	};

	componentName = 'circular-category';

	render() {
		const {
			moreText,
			title,
			clickUrl,
			className,
			imageURL,
			renderImageInServer,
		} = this.props;
		const titleText = moreText || title;
		return (
			<Link className='circular-category-link' to={clickUrl}>
				<div className={`circular-category-wrapper ${className || ''}`}>
					<Image
						className='category-image'
						url={imageURL}
						width={60}
						height={60}
						alt={titleText}
						render={renderImageInServer}
					/>
					<div className='category-title'>
						<span>{titleText}</span>
					</div>
				</div>
			</Link>
		);
	}
}

export default CircularCategory;
