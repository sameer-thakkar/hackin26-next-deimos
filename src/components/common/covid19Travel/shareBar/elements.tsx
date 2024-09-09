/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const Wrapper = styled.div`
	width: 100%;
	background: #f8f8f8;
	padding: 11px 0;
	display: flex;
	justify-content: flex-end;
	position: relative;
`;

export const Button = styled.div`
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

export const Embed = styled.div<{ show: boolean }>`
	cursor: default;
	position: absolute;
	top: 100%;
	right: 10%;
	width: 500px;
	background: #ffffff;
	box-shadow: 0px 5px 20px rgba(0, 0, 0, 0.1);
	border-radius: 4px;
	display: ${({ show }) => (show ? 'block' : 'none')};
	padding: 16px;
	@media (max-width: 768px) {
		right: 0;
		width: 100%;
	}
`;

export const EmbedTitle = styled.div`
	font-family: Graphik;
	font-weight: 600;
	font-size: 16px;
	line-height: 24px;
	margin-bottom: 8px;
`;

export const EmbedDescription = styled.div`
	font-family: Avenir;
	font-weight: normal;
	font-size: 16px;
	line-height: 26px;
	margin-bottom: 16px;
`;

export const TextAreaWrapper = styled.div`
	display: flex;
	border: 1px solid #e2e2e2;
	border-radius: 4px;
	padding: 16px;
`;

export const TextArea = styled.textarea`
	outline: none;
	resize: none;
	font-weight: 500;
	font-size: 14px;
	line-height: 22px;
	width: 100%;
	min-height: 150px;
	margin-right: 16px;
`;

export const CopyText = styled.div`
	height: max-content;
	font-weight: 800;
	font-size: 12px;
	line-height: 16px;
	color: #ef0404;
	cursor: copy;
`;

export const CopiedText = styled.div`
	height: max-content;
	font-weight: 800;
	font-size: 12px;
	line-height: 16px;
	color: #c4c4c4;
`;

export const Share = styled.div<{ show: boolean }>`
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
