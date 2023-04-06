import React from 'react';

type Props = {
    heading?: string;
    imageURL?: string;
    className?: string;
    cityName?: string;
    imageWidth?: number;
    imageHeight?: number;
};

class CategoryTopCard extends React.Component<Props> {

	getCategoryTopCard = () => (
		<div
			className={`category-top-card-wrapper ${
				this.props.className || ''
			}`}
		>
			<div className='category-top-card'>
				<div className='category-top-content-wrapper'>
					<div className='vertical-center'>
						<div className='vertical-content'>
							<div className='category-top-title'>
								<h1>{this.props.heading}</h1>
							</div>
							<div className='category-top-cityName'>
								<span className='city-name block'>
									{this.props.cityName}
								</span>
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
