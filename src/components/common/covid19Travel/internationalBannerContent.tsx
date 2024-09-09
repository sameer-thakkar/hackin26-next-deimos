import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import dayjs from 'Utils/dayjsUtil';

const Wrapper = styled.div`
	margin: 0 auto;
	width: 1200px;
	color: white;
	display: grid;
	grid-gap: 16px;
	@media (max-width: 1200px) {
		width: 100%;
		padding: 0 16px;
	}
`;

const Heading = styled.h1`
	color: white;
	font-family: Graphik;
	font-weight: 500;
	font-size: 48px;
	line-height: 53px;
	@media (max-width: 768px) {
		font-size: 24px;
		line-height: 26px;
	}
`;

const BannerIntroduction = styled.div`
	font-size: 16px;
	line-height: 26px;
	max-width: 750px;
`;

export const LiveUpdates = styled.div`
	font-family: Graphik;
	font-weight: 500;
	font-size: 12px;
	line-height: 28px;
	padding: 2px 12px;
	background: #34a853;
	border-radius: 4px;
	width: max-content;
	:after {
		content: 'LIVE UPDATES';
	}
	@media (max-width: 768px) {
		font-size: 10px;
		line-height: 11px;
		padding: 7px 5px;
	}
`;

const LastUpated = styled.div`
	font-family: Avenir;
	font-size: 12px;
	line-height: 19px;
	margin-top: 16px;
`;

const InternationalBannerContent: React.FC<
	React.PropsWithChildren<{
		heading: string;
		introduction: string;
	}>
> = ({ heading, introduction }) => {
	return (
		<Wrapper>
			<Heading>{heading}</Heading>
			<BannerIntroduction>{introduction}</BannerIntroduction>
			<LiveUpdates />
			<LastUpated>
				Last updated - {dayjs().format('MMMM D, YYYY')}
			</LastUpated>
		</Wrapper>
	);
};

export default InternationalBannerContent;
