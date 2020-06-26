import React from 'react';
import styled from 'styled-components';
import {
	TwitterShareButton,
	FacebookShareButton,
	LinkedinShareButton,
} from 'react-share';
import { TWITTER, FACEBOOK, LINKEDIN } from 'Assets/commonSvgs';

const SideWrapper = styled.div<{ top: number }>`
	position: fixed;
	width: 100%;
	top: ${({ top }) => top}px;
	@media (max-width: 1350px) {
		display: none;
	}
`;

const SideButtons = styled.div`
	width: 1400px;
	margin: 0 auto;
	display: grid;
	grid-gap: 16px;
	button {
		width: max-content;
	}
`;

const RegularWrapper = styled.div`
	display: none;
	@media (max-width: 1350px) {
		display: block;
	}
`;

const RegularTitle = styled.div`
	font-size: 14px;
	line-height: 20px;
	margin-bottom: 16px;
	text-align: center;
`;

const RegularButtons = styled.div`
	margin: 0 auto;
	width: max-content;
	display: grid;
	grid-auto-flow: column;
	grid-gap: 16px;
`;

const ShareButtons: React.FC<{
	type: 'side' | 'regular';
	url: string;
	top?: number;
	tweet: string;
	facebookQuote: string;
	facebookHashtags: string;
	linkedInSummary: string;
}> = ({
	type,
	url,
	top = 150,
	tweet,
	facebookHashtags,
	facebookQuote,
	linkedInSummary,
}) => {
	const Buttons = (
		<>
			<TwitterShareButton title={tweet} url={url}>
				{TWITTER}
			</TwitterShareButton>
			<FacebookShareButton
				quote={facebookQuote}
				hashtag={facebookHashtags}
				url={url}
			>
				{FACEBOOK}
			</FacebookShareButton>
			<LinkedinShareButton summary={linkedInSummary} url={url}>
				{LINKEDIN}
			</LinkedinShareButton>
		</>
	);

	if (type === 'side') {
		return (
			<SideWrapper top={top}>
				<SideButtons>{Buttons}</SideButtons>
			</SideWrapper>
		);
	} else if (type === 'regular') {
		return (
			<RegularWrapper>
				<RegularTitle>Also Share on</RegularTitle>
				<RegularButtons>{Buttons}</RegularButtons>
			</RegularWrapper>
		);
	}
};

export default ShareButtons;
