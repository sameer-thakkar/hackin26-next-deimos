import React from 'react';
import styled from 'styled-components';

const REVIEWS_DATA = [
	{
		imageUrl:
			'https://cdn-imgix.headout.com/userCollectedReviewMediaFiles/11242866/bef80431622256b36f70052f295c72b4-caccf55239b4',
		profileUrl: 'https://cdn-imgix-open.headout.com/reviews/82.jpg',
		username: 'Yuri',
		title: 'Best experiences on headout',
		content:
			'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Soluta ea aperiam magni amet? Ipsa magni aut rem alias quisquam at cumque deserunt, fuga sunt, veritatis, sequi eaque et consequatur placeat!',
		rating: 4.6,
	},
];

const StyledCardContainer = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: flex-start;
	align-items: stretch;
`;
const reviewCard = () => {
	return <div></div>;
};

export default reviewCard;
