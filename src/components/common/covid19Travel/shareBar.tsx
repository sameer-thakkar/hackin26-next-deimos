import React from 'react';
import styled from 'styled-components';
import { TwitterShareButton, FacebookShareButton } from 'react-share';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { CODE, SHARE, TWITTER, FACEBOOK } from 'Assets/commonSvgs';

const Wrapper = styled.div`
	width: 100%;
	background: #f8f8f8;
	padding: 11px 0;
	display: flex;
	justify-content: flex-end;
	position: relative;
`;

const Button = styled.div`
	display: grid;
	grid-template-columns: repeat(2, auto);
	grid-gap: 8px;
	font-family: Avenir;
	font-weight: 800;
	font-size: 16px;
	line-height: 16px;
	margin-right: 32px;
	cursor: pointer;
	:last-child {
		margin-right: 16px;
	}
`;

const Embed = styled.div<{ show: boolean }>`
	cursor: default;
	position: absolute;
	top: 100%;
	right: 10%;
	width: 500px;
	height: 200px;
	background: #ffffff;
	box-shadow: 0px 5px 20px rgba(0, 0, 0, 0.1);
	border-radius: 4px;
	display: ${({ show }) => (show ? 'flex' : 'none')};
	padding: 16px;
	@media (max-width: 768px) {
		right: 0;
		width: 100%;
	}
`;

const TextArea = styled.textarea`
	outline: none;
	resize: none;
	font-weight: 500;
	font-size: 14px;
	line-height: 22px;
	width: 100%;
`;

const CopyText = styled.div`
	height: max-content;
	font-weight: 800;
	font-size: 12px;
	line-height: 16px;
	color: #ef0404;
	cursor: copy;
`;

const CopiedText = styled.div`
	height: max-content;
	font-weight: 800;
	font-size: 12px;
	line-height: 16px;
	color: #c4c4c4;
`;

const Share = styled.div<{ show: boolean }>`
	position: absolute;
	top: 100%;
	background: #ffffff;
	box-shadow: 0px 5px 20px rgba(0, 0, 0, 0.1);
	border-radius: 4px;
	padding: 16px;
	width: 80px;
	display: ${({ show }) => (show ? 'grid' : 'none')};
	justify-content: center;
	grid-gap: 16px;
`;

const ShareBar: React.FC<{
	shareUrl: string;
	embedCode: string;
	tweet: string;
	facebookQuote: string;
	facebookHashtags: string;
}> = ({ shareUrl, embedCode, tweet, facebookHashtags, facebookQuote }) => {
	const [copyStatus, setCopyStatus] = React.useState(false);
	const [showEmbed, setShowEmbed] = React.useState(false);
	const [showShare, setShowShare] = React.useState(false);
	const embedRef = React.useRef(null);
	const textareaRef = React.useRef(null);
	const shareRef = React.useRef(null);

	useCaptureClickOutside(embedRef, () => {
		setShowEmbed(false);
	});

	useCaptureClickOutside(shareRef, () => {
		setShowShare(false);
	});

	const copyToClipboard = (e) => {
		e.stopPropagation();
		textareaRef.current.select();
		document.execCommand('copy');
		setCopyStatus(true);
		setTimeout(() => {
			setCopyStatus(false);
		}, 1000);
	};

	return (
		<Wrapper>
			<Button
				ref={embedRef}
				onClick={() => {
					setShowEmbed((c) => !c);
				}}
			>
				{CODE} Embed
				<Embed show={showEmbed}>
					<TextArea ref={textareaRef} value={embedCode} />
					{copyStatus ? (
						<CopiedText>COPIED</CopiedText>
					) : (
						<CopyText onClick={copyToClipboard}>COPY</CopyText>
					)}
				</Embed>
			</Button>
			<Button
				ref={shareRef}
				onClick={() => {
					setShowShare((c) => !c);
				}}
			>
				{SHARE} Share
				<Share show={showShare}>
					<TwitterShareButton title={tweet} url={shareUrl}>
						{TWITTER}
					</TwitterShareButton>
					<FacebookShareButton
						quote={facebookQuote}
						hashtag={facebookHashtags}
						url={shareUrl}
					>
						{FACEBOOK}
					</FacebookShareButton>
				</Share>
			</Button>
		</Wrapper>
	);
};

export default ShareBar;
