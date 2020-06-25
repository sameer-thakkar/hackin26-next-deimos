import React from 'react';
import ReviewCard from './reviewCard';
import PlatformUtils from 'Utils/platformUtils';
import { DEVICE_TYPE } from 'Constants/constants';

class HeadoutReviewSection extends React.PureComponent {
	constructor(props) {
		super(props);
		this.state = {
			userReviews: [
				{
					nonCustomerName: 'Andrew',
					rating: 5,
					title: 'Amazing experience for a brilliant price',
					content: `Our driver for the desert was extremely friendly and very informative. 
				Overall a really good time and would recommend this to everyone on holiday in dubai!`,
					reviewerImageUrl:
						'https://cdn-s3.headout.com/assets/images/reviews/13.jpg',
					className: '',
				},
				{
					nonCustomerName: 'Melissa',
					rating: 4,
					title: 'Great customer service',
					content: `The Headout woman was there promptly at 7:30 PM. 
				The seats were great. Every thing went perfectly from beginning to end! 
				Would definitely recommend Headout to all my friends & family!`,
					reviewerImageUrl:
						'https://cdn-s3.headout.com/assets/images/reviews/2.jpg',
					className: '',
				},
				{
					nonCustomerName: 'Adeline',
					rating: 5,
					title: 'Absolutely worth it.',
					content: `We stood in line at the Catacombs in Paris for over an hour and it hardly moved. 
				We bought tickets from headout while standing in line, picked them up down the street, and walked right in. 
				It saved us SO much time.`,
					reviewerImageUrl:
						'https://cdn-s3.headout.com/assets/images/reviews/23.jpg',
					className: '',
				},
			],
			activeOverlay: false,
		};
		this.deviceType = PlatformUtils.detectDevice();
	}

	onReadMoreClick = index => {
		if (this.deviceType === DEVICE_TYPE.MOBILE) {
			const userReviews = this.state.userReviews.slice();
			userReviews[index] = {
				...userReviews[index],
				className: 'highlight',
			};
			this.setState({ userReviews, activeOverlay: true });
		}
	};

	onClick = () => {
		if (this.deviceType === DEVICE_TYPE.MOBILE) {
			this.setState(this.initialState);
		}
	};

	getReviews = (userClassName = '') =>
		this.state.userReviews.map((userReview, index) => {
			const {
				nonCustomerName,
				rating,
				title,
				content,
				reviewerImageUrl,
				className,
			} = userReview;
			return (
				<ReviewCard
					{...{
						nonCustomerName,
						rating,
						title,
						content,
						reviewerImageUrl,
					}}
					key={index}
					onReadMoreClick={() => this.onReadMoreClick(index)}
					className={`${userClassName} ${className}`}
				/>
			);
		});

	render() {
		return (
			<div className='core-column-container review-section-wrapper'>
				{this.deviceType === DEVICE_TYPE.MOBILE ? (
					<div
						id='review-highlight'
						onClick={() => this.onClick()}
						className={this.state.activeOverlay ? 'active' : ''}
					>
						{this.getReviews('review-popup')}
					</div>
				) : null}
				<div className='reviews-wrapper'>{this.getReviews()}</div>
			</div>
		);
	}
}

export default HeadoutReviewSection;
