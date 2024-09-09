import React from 'react';
import {
	FacebookShareButton,
	LinkedinShareButton,
	TwitterShareButton,
} from 'react-share';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { FACEBOOK, LINKEDIN, TWITTER } from 'Assets/commonSvgs';

const SideWrapper = styled.div<{ bottom: number }>`
	position: fixed;
	width: 100%;
	top: ${({ bottom }) => 100 - bottom}vh;
	position: sticky;
	margin-bottom: 40px;
	margin-top: -174px;
	z-index: 3;
	@media (max-width: 1350px) {
		display: none;
	}
`;

const SideButtons = styled.div`
	width: 1400px;
	margin: 0 auto;
	display: grid;
	grid-gap: 16px;
	z-index: 0;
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

// @ts-expect-error TS(2322): Type '({ type, url, tweet, facebookHashtag, facebo... Remove this comment to see the full error message
const ShareButtons: React.FC<
	React.PropsWithChildren<{
		type: 'side' | 'regular';
		url: string;
		tweet: string;
		facebookQuote: string;
		facebookHashtag: string;
		bottom?: number;
	}>
> = ({ type, url, tweet, facebookHashtag, facebookQuote, bottom = 30 }) => {
	const Buttons = (
		<>
			<TwitterShareButton title={tweet} url={url}>
				{TWITTER}
			</TwitterShareButton>
			<FacebookShareButton
				quote={facebookQuote}
				hashtag={facebookHashtag}
				url={url}
			>
				{FACEBOOK}
			</FacebookShareButton>
			<LinkedinShareButton url={url}>{LINKEDIN}</LinkedinShareButton>
		</>
	);

	if (type === 'side') {
		return (
			<SideWrapper bottom={bottom}>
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
