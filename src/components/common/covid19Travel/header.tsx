import React, { useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Logo from 'Containers/common/logo';

import { Chevron, HAMBURGER } from 'Assets/commonSvgs';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';

import JumpLink from './jumpLink';

const HeaderInternal = styled.div`
	max-width: 1200px;
	margin: 0 auto;
	height: 100%;
	display: grid;
	align-items: center;
	grid-auto-flow: column;
	.main-logo-wrapper {
		height: unset;
		img {
			height: 24px;
		}
	}
	@media (max-width: 768px) {
		padding: 0 16px;
		width: 100%;
		.main-logo-wrapper {
			height: unset;
			img {
				height: 16px;
			}
		}
	}
`;

const HeaderItems = styled.div`
	z-index: 2;
	display: grid;
	grid-auto-flow: column;
	grid-gap: 72px;
	justify-self: flex-end;
	padding: 16px;
	div,
	a {
		font-family: Avenir, proxima-nova, Arial, sans-serif;
		font-weight: 400;
		font-size: 16px !important;
		line-height: 24px !important;
		cursor: pointer;
		color: #444444;
	}
	@media (max-width: 768px) {
		grid-gap: 10px;
		grid-auto-flow: row;
		background: white;
		position: fixed;
		right: 2%;
		top: 56px;
		box-shadow: 0px 10px 12px -4px rgba(33, 33, 33, 0.15);
	}
`;

const StyledHeaderDropdown = styled.div`
	font-weight: 500;
	font-size: 18px;
	line-height: 21px;
	cursor: pointer;
	display: flex;
	svg {
		margin-left: 8px;
		width: 17px;
		align-self: center;
		display: inline;
	}
`;

const HeaderDropdownLinks = styled.div<{ show: boolean }>`
	display: ${({ show }) => (show ? 'grid' : 'none')};
	position: absolute;
	top: 48px;
	background: white;
	border: 0.5px solid #bdbcbc;
	border-radius: 2px;
	z-index: 1;
	padding: 16px;
	width: 250px;
	grid-gap: 16px;
	div,
	a {
		font-weight: 400;
	}
	div {
		:hover {
			color: #8000ff;
		}
	}
	@media (max-width: 768px) {
		position: unset;
		border: unset;
	}
`;

export const HeaderLink: React.FC<
	React.PropsWithChildren<{
		href: string;
		text: string;
		target?: string;
	}>
> = ({ href, text, target = '_blank' }) => {
	if (href[0] === '#') {
		return <JumpLink to={href.slice(1, href.length)}>{text}</JumpLink>;
	} else {
		return (
			<a rel='noopener noreferrer' href={href} target={target}>
				{text}
			</a>
		);
	}
};

export const HeaderDropdown: React.FC<
	React.PropsWithChildren<{
		name: string;
		links: {
			href: string;
			text: string;
			target?: string;
		}[];
		isMobile: boolean;
	}>
> = ({ name, links, isMobile }) => {
	const [headerDropdown, setHeaderDropdown] = React.useState(false);
	const headerDropdownRef = useRef(null);
	const headerDropdownLinksRef = useRef(null);
	useCaptureClickOutside(
		headerDropdownLinksRef,
		() => {
			if (!isMobile) setHeaderDropdown(false);
		},
		[headerDropdownRef],
	);
	return (
		<div
			css={`
				position: relative;
			`}
		>
			<StyledHeaderDropdown
				ref={headerDropdownRef}
				onClick={() => {
					setHeaderDropdown(c => !c);
				}}
			>
				{name} <Chevron />
			</StyledHeaderDropdown>
			<HeaderDropdownLinks
				onClick={() => {
					setHeaderDropdown(c => !c);
				}}
				ref={headerDropdownLinksRef}
				show={headerDropdown}
			>
				{links.map((link, index) => {
					const target = link.target ? link.target : '_blank';
					if (link.href[0] === '#') {
						return (
							<JumpLink
								key={index}
								to={link.href.slice(1, link.href.length)}
							>
								{link.text}
							</JumpLink>
						);
					} else {
						return (
							<a
								href={link.href}
								rel='noopener noreferrer'
								target={target}
							>
								{link.text}
							</a>
						);
					}
				})}
			</HeaderDropdownLinks>
		</div>
	);
};

const Header: React.FC<
	React.PropsWithChildren<{ isMobile: boolean; isSticky?: boolean }>
> = ({ children, isMobile, isSticky = false }) => {
	const [showMobileMenu, setShowMobileMenu] = React.useState(false);
	const hamburgerRef = useRef(null);
	useCaptureClickOutside(
		hamburgerRef,
		() => {
			setShowMobileMenu(false);
		},
		[],
	);
	return (
		<header
			css={`
				height: 72px;
				border-bottom: 1px solid #dadada;
				@media (max-width: 768px) {
					height: 56px;
				}
				${isSticky &&
				'position: sticky; top: 0; z-index: 1; background: white;'}
				z-index: 5;
			`}
		>
			<HeaderInternal>
				{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
				<Logo clickUrl='/' />
				{isMobile ? (
					<div
						css={`
							justify-self: flex-end;
						`}
						ref={hamburgerRef}
					>
						<div
							onClick={() => {
								setShowMobileMenu(c => !c);
							}}
						>
							{HAMBURGER}
						</div>
						{showMobileMenu && (
							<HeaderItems>{children}</HeaderItems>
						)}
					</div>
				) : (
					<HeaderItems>{children}</HeaderItems>
				)}
			</HeaderInternal>
		</header>
	);
};

export default Header;
